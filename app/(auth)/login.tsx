import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import { auth } from "@/src/firebase/firebase";
import { AppStyles } from "@/styles/AppStyles";

const mapAuthError = (code?: string) => {
  switch (code) {
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/missing-password":
      return "Please enter your password.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
      return "Incorrect email or password.";
    case "auth/user-not-found":
      return "No account found with that email.";
    case "auth/email-already-in-use":
      return "That email is already in use. Try signing in instead.";
    case "auth/weak-password":
      return "Password is too weak. Use at least 6 characters.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    default:
      return "Login failed. Please try again.";
  }
};

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [activeAction, setActiveAction] = useState<"signin" | "create" | null>(
    null
  );

  const validate = () => {
    const e = email.trim();

    if (!e) return "Please enter your email.";
    if (!pw) return "Please enter your password.";
    if (!e.includes("@")) return "That email doesn’t look right.";
    if (pw.length < 6) return "Password must be at least 6 characters.";

    return null;
  };

  const handleSignIn = async () => {
    if (submitting) return;

    setError("");
    const msg = validate();
    if (msg) return setError(msg);

    try {
      setSubmitting(true);
      setActiveAction("signin");
      await signInWithEmailAndPassword(auth, email.trim(), pw);
    } catch (e: any) {
      setError(mapAuthError(e?.code));
    } finally {
      setSubmitting(false);
      setActiveAction(null);
    }
  };

  const handleCreateAccount = async () => {
    if (submitting) return;

    setError("");
    const msg = validate();
    if (msg) return setError(msg);

    try {
      setSubmitting(true);
      setActiveAction("create");
      await createUserWithEmailAndPassword(auth, email.trim(), pw);
    } catch (e: any) {
      setError(mapAuthError(e?.code));
    } finally {
      setSubmitting(false);
      setActiveAction(null);
    }
  };

  return (
    <View style={AppStyles.loginContainer}>
      <View style={AppStyles.card}>
        <Text style={AppStyles.title}>Login</Text>

        <TextInput
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            if (error) setError("");
          }}
          placeholder="Email"
          placeholderTextColor="rgba(255,255,255,0.6)"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          keyboardAppearance="dark"
          textContentType="username"
          editable={!submitting}
          style={AppStyles.input}
        />

        <TextInput
          value={pw}
          onChangeText={(text) => {
            setPw(text);
            if (error) setError("");
          }}
          placeholder="Password"
          placeholderTextColor="rgba(255,255,255,0.6)"
          secureTextEntry
          autoCorrect={false}
          keyboardAppearance="dark"
          textContentType="password"
          editable={!submitting}
          style={AppStyles.input}
        />

        {!!error && <Text style={AppStyles.body}>{error}</Text>}

        <Pressable
          onPress={handleSignIn}
          style={AppStyles.primaryButton}
          disabled={submitting}
        >
          <Text style={AppStyles.buttonText}>
            {activeAction === "signin" ? "Signing In..." : "Sign In"}
          </Text>
        </Pressable>

        <Pressable
          onPress={handleCreateAccount}
          style={AppStyles.secondaryButton}
          disabled={submitting}
        >
          <Text style={AppStyles.buttonText}>
            {activeAction === "create" ? "Creating Account..." : "Create Account"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}