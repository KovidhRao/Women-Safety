import * as Location from "expo-location";
import { Accelerometer } from "expo-sensors";
import { useEffect, useRef, useState } from "react";
import { Alert, Linking, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { getMyProfile } from "../../lib/getProfile";
import { supabase } from "../../supabaseClient";

export default function SosScreen() {
  const shakeRef = useRef({ lastX: 0, lastY: 0, lastZ: 0, lastTime: 0 });
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    getMyProfile().then(setProfile);
    const sub = Accelerometer.addListener(({ x, y, z }) => {
      const now = Date.now();
      const { lastX, lastY, lastZ, lastTime } = shakeRef.current;
      if (now - lastTime > 500) {
        const delta = Math.abs(x - lastX) + Math.abs(y - lastY) + Math.abs(z - lastZ);
        if (delta > 1.5) triggerSOS("SHAKE"); // placeholder enum value
        shakeRef.current = { lastX: x, lastY: y, lastZ: z, lastTime: now };
      }
    });
    Accelerometer.setUpdateInterval(200);
    return () => sub.remove();
  }, []);

  const triggerSOS = async (triggerType) => {
    if (!profile) return;
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Location access is required to send SOS.");
      return;
    }
    const location = await Location.getCurrentPositionAsync({});
    const { latitude, longitude } = location.coords;

    // Create the incident (placeholder enum values - confirm with your team)
    const { data: incident, error } = await supabase
      .from("sos_incidents")
      .insert({
        user_id: profile.id,
        trigger_type: triggerType, // e.g. 'BUTTON' or 'SHAKE'
        status: "ACTIVE",          // placeholder
        latitude,
        longitude,
      })
      .select()
      .single();

    if (error) {
      Alert.alert("SOS failed to log", error.message);
      return;
    }

    // Fetch emergency contacts, ordered by priority
    const { data: contacts } = await supabase
      .from("emergency_contacts")
      .select("*")
      .eq("user_id", profile.id)
      .order("priority", { ascending: true });

    if (!contacts || contacts.length === 0) {
      Alert.alert("SOS logged", "No emergency contacts saved yet — add some in the Contacts screen.");
      return;
    }

    const mapsLink = `https://maps.google.com/?q=${latitude},${longitude}`;
    const message = `EMERGENCY! I need help. My location: ${mapsLink}`;
    const smsUrl = `sms:${contacts[0].phone}?body=${encodeURIComponent(message)}`;
    Linking.openURL(smsUrl);

    Alert.alert("SOS Triggered", `Incident #${incident.id.slice(0, 8)} logged. Alert prepared for ${contacts[0].name}.`);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.hint}>Shake your phone or press the button below to trigger SOS</Text>
      <TouchableOpacity style={styles.sosButton} onPress={() => triggerSOS("BUTTON")}>
        <Text style={styles.sosText}>SOS</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  hint: { textAlign: "center", marginBottom: 30, color: "#555" },
  sosButton: { width: 160, height: 160, borderRadius: 80, backgroundColor: "red", justifyContent: "center", alignItems: "center", elevation: 5 },
  sosText: { color: "white", fontSize: 32, fontWeight: "bold" },
});