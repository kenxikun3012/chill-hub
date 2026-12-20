import { emailSchema, passwordSchema, studentIdNumberSchema, TERMS_VERSION } from "@chill-hub/shared";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { Text } from "../src/components/text";
import { useColors } from "../src/lib/theme";
import { Banner, Button, Field, Link, Muted, PasswordField, Screen, Steps } from "../src/components/ui";
import { api, errorMessage } from "../src/lib/api";
import { useSession } from "../src/lib/session";

interface PublicSettings {
  allowed_email_domains?: string[];
  signup_join_code_required?: boolean;
  email_verification_required?: boolean;
}

/** Sign-up step 1: student ID number first, then the club's join code (if one is set), name, email and password. */
export default function SignUp() {
  const { startSession } = useSession();
  const [studentId, setStudentId] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [domains, setDomains] = useState<string[]>([]);
  const [codeRequired, setCodeRequired] = useState(false);
  const [emailVerificationRequired, setEmailVerificationRequired] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const colors = useColors();

  useEffect(() => {
    api<PublicSettings>("/settings/public")
      .then((s) => {
        setDomains(s.allowed_email_domains ?? []);
        setCodeRequired(!!s.signup_join_code_required || s.email_verification_required === false);
        setEmailVerificationRequired(s.email_verification_required !== false);
      })
      .catch(() => undefined); // only hints; the server still checks
  }, []);

  async function submit() {
    const parsedId = studentIdNumberSchema.safeParse(studentId);
    const parsedEmail = emailSchema.safeParse(email);
    const parsedPassword = passwordSchema.safeParse(password);
    const next: Record<string, string> = {};
    if (!parsedId.success) next.studentId = "Enter it like 22/29484";
    if (codeRequired && !joinCode.trim()) next.joinCode = "Enter the club's join code";
    if (!name.trim()) next.name = "Enter your full name";
    if (!parsedEmail.success) next.email = "Enter a valid email address";
    if (!parsedPassword.success) next.password = parsedPassword.error.issues[0]?.message ?? "Enter a password";
    if (password !== confirm) next.confirm = "The passwords don't match";
    if (!agreed) next.terms = "Tick this to continue";
    setErrors(next);
    setFormError(undefined);
    if (Object.keys(next).length || !parsedId.success || !parsedEmail.success) return;

    setBusy(true);
    try {
      const result = await api<{ token: string | null }>("/auth/sign-up/email", {
        method: "POST",
        body: {
          name: name.trim(),
          email: parsedEmail.data,
          password,
          studentIdNumber: parsedId.data,
          termsVersion: TERMS_VERSION,
          ...(joinCode.trim() ? { joinCode: joinCode.trim() } : {}),
        },
      });
      if (result.token) await startSession(result.token);
      else router.push({ pathname: "/verify-email", params: { email: parsedEmail.data } });
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen title="Create account" back>
      <Steps current={1} label="Your account" />
      {formError ? <Banner tone="bad">{formError}</Banner> : null}
      <Field
        label="Student ID number"
        value={studentId}
        onChangeText={setStudentId}
        error={errors.studentId}
        hint="Like 22/29484. Only admins can see it."
        autoCapitalize="none"
        autoCorrect={false}
      />
      {codeRequired ? (
        <Field
          label="Club join code"
          value={joinCode}
          onChangeText={setJoinCode}
          error={errors.joinCode}
          hint="Ask the esports club for it."
          autoCapitalize="none"
          autoCorrect={false}
        />
      ) : null}
      <Field label="Full name" value={name} onChangeText={setName} error={errors.name} autoComplete="name" />
      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
        hint={`${domains.length ? `Must end in @${domains.join(" or @")}. ` : ""}${emailVerificationRequired ? "We'll send a code to check it." : "Use this email to log in. A club admin reviews your application."}`}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
      />
      <PasswordField
        label="Password"
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        hint="At least 8 characters"
        autoComplete="new-password"
      />
      <PasswordField
        label="Confirm password"
        value={confirm}
        onChangeText={setConfirm}
        error={errors.confirm}
        autoComplete="new-password"
      />
      <View className="gap-1">
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: agreed }}
          onPress={() => setAgreed(!agreed)}
          className="min-h-[44px] flex-row items-center gap-3"
        >
          <View className={`h-[22px] w-[22px] items-center justify-center rounded-[6px] ${agreed ? "bg-accent" : "border-2 border-line"}`}>
            {agreed ? <Ionicons name="checkmark" size={16} color={colors.onAccent} /> : null}
          </View>
          <Text className="flex-1 text-base text-ink">
            I accept the <Link onPress={() => router.push("/terms")}>Terms</Link> and the{" "}
            <Link onPress={() => router.push("/privacy")}>Privacy Policy</Link>
          </Text>
        </Pressable>
        {errors.terms ? <Text className="text-sm text-bad">{errors.terms}</Text> : null}
      </View>
      <Button title="Next" onPress={submit} busy={busy} />
      <Muted center>
        Already have an account? <Link onPress={() => router.replace("/log-in")}>Log in</Link>
      </Muted>
    </Screen>
  );
}
