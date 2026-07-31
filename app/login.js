import { FirebaseRecaptchaVerifierModal } from "expo-firebase-recaptcha";
import { router } from "expo-router";
import { signInWithPhoneNumber } from "firebase/auth";
import { useRef, useState } from "react";
import {
  Alert,
  Button,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { auth, firebaseConfig } from "../firebaseConfig";
import { getMyProfile } from "../lib/getProfile";

export default function LoginScreen() {
  const recaptchaVerifier = useRef(null);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const [sending, setSending] = useState(false);

  const sendOtp = async () => {
    const formattedPhone = phone.trim();

    if (!/^\+\d{8,15}$/.test(formattedPhone)) {
      Alert.alert(
        "Invalid phone number",
        "Use international format, for example +919876543210."
      );
      return;
    }

    try {
      setSending(true);
      const result = await signInWithPhoneNumber(
        auth,
        formattedPhone,
        recaptchaVerifier.current
      );
      setConfirmation(result);
      Alert.alert("OTP sent", "Check the SMS sent to your phone.");
    } catch (error) {
      Alert.alert("Could not send OTP", error.message);
    } finally {
      setSending(false);
    }
  };

  const verifyOtp = async () => {
    if (!confirmation) return;
    if (otp.trim().length < 6) {
      Alert.alert("Invalid OTP", "Enter the six-digit SMS code.");
      return;
    }

    try {
      await confirmation.confirm(otp.trim());

      const profile = await getMyProfile();
      router.replace(profile ? "/contacts" : "/register");
    } catch (error) {
      Alert.alert("Verification failed", error.message);
    }
  };

  return (
    <View style={styles.container}>
      <FirebaseRecaptchaVerifierModal
        ref={recaptchaVerifier}
        firebaseConfig={firebaseConfig}
      />

      <Text style={styles.title}>Phone Sign In</Text>

      {!confirmation ? (
        <>
          <Text style={styles.help}>Enter your number with country code.</Text>
          <TextInput
            style={styles.input}
            placeholder="+919876543210"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            autoCapitalize="none"
          />
          <Button
            title={sending ? "Sending..." : "Send OTP"}
            onPress={sendOtp}
            disabled={sending}
          />
        </>
      ) : (
        <>
          <Text style={styles.help}>Enter the OTP sent by SMS.</Text>
          <TextInput
            style={styles.input}
            placeholder="6-digit OTP"
            value={otp}
            onChangeText={setOtp}
            keyboardType="number-pad"
            maxLength={6}
          />
          <Button title="Verify OTP" onPress={verifyOtp} />
          <Text style={styles.link} onPress={() => setConfirmation(null)}>
            Change phone number
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24 },
  title: { fontSize: 28, fontWeight: "bold", textAlign: "center", marginBottom: 12 },
  help: { textAlign: "center", color: "#555", marginBottom: 16 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 14,
  },
  link: { color: "blue", textAlign: "center", marginTop: 18 },
});