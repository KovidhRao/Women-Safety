import * as Contacts from "expo-contacts";
import { useEffect, useState } from "react";
import { Alert, Button, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { getMyProfile } from "../../lib/getProfile";
import { supabase } from "../../supabaseClient";

export default function ContactsScreen() {
  const [profile, setProfile] = useState(null);
  const [emergencyContacts, setEmergencyContacts] = useState([]);

  useEffect(() => {
    (async () => {
      const me = await getMyProfile();
      setProfile(me);
      await loadContacts(me.id);

      // Realtime: auto-update this list if a contact is added/removed from another screen or device
      const channel = supabase
        .channel("emergency_contacts_changes")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "emergency_contacts", filter: `user_id=eq.${me.id}` },
          () => loadContacts(me.id)
        )
        .subscribe();
      return () => supabase.removeChannel(channel);
    })();
  }, []);

  const loadContacts = async (userId) => {
    const { data, error } = await supabase
      .from("emergency_contacts")
      .select("*")
      .eq("user_id", userId)
      .order("priority", { ascending: true });
    if (!error) setEmergencyContacts(data);
  };

  const pickFromPhoneContacts = async () => {
    const { status } = await Contacts.requestPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Allow contacts access to add emergency contacts.");
      return;
    }
    const { data } = await Contacts.getContactsAsync({ fields: [Contacts.Fields.PhoneNumbers] });
    const withPhone = data.find((c) => c.phoneNumbers && c.phoneNumbers.length > 0);
    if (!withPhone) {
      Alert.alert("No contact with a phone number found");
      return;
    }
    const { error } = await supabase.from("emergency_contacts").insert({
      user_id: profile.id,
      name: withPhone.name,
      phone: withPhone.phoneNumbers[0].number,
      priority: emergencyContacts.length + 1,
      relationship: "OTHER", // placeholder - confirm the real enum values with your team
    });
    if (error) Alert.alert("Couldn't save contact", error.message);
  };

  const removeContact = async (id) => {
    await supabase.from("emergency_contacts").delete().eq("id", id);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Emergency Contacts</Text>
      <Button title="Add Contact From Phone" onPress={pickFromPhoneContacts} />
      <FlatList
        data={emergencyContacts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text>{item.name} — {item.phone} (priority {item.priority})</Text>
            <TouchableOpacity onPress={() => removeContact(item.id)}>
              <Text style={styles.remove}>Remove</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 16 },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 10, borderBottomWidth: 1, borderColor: "#eee" },
  remove: { color: "red" },
});