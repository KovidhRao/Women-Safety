import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Button,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { auth } from "../firebaseConfig";
import { supabase } from "../supabaseClient";

export default function RegisterScreen() {
  const [name, setName] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");

  const saveProfile = async () => {
    const user = auth.currentUser;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (!name.trim()) {
      Alert.alert("Missing name", "Enter your full name.");
      return;
    }

    const { error } = await supabase.from("users").insert({
      firebase_uid: user.uid,
      full_name: name.trim(),
      phone: user.phoneNumber,
      blood_group: bloodGroup.trim() || null,
    });

    if (error) {
      Alert.alert("Profile save failed", error.message);
      return;
    }

    router.replace("/contacts");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Complete Profile</Text>
      <Text style={styles.phone}>Verified phone: {auth.currentUser?.phoneNumber}</Text>

      <TextInput
        style={styles.input}
        placeholder="Full Name"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="Blood Group (optional)"
        value={bloodGroup}
        onChangeText={setBloodGroup}
      />

      <Button title="Save Profile" onPress={saveProfile} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24 },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 12 },
  phone: { marginBottom: 20, color: "#555" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
});