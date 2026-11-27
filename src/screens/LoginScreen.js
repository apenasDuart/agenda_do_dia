import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AnimatedLogo from '../components/AnimatedLogo';
import ErrorModal from '../components/ErrorModal';
import { COLORS, FONT_SIZES, RADII, SHADOWS, SPACING } from '../constants/theme';
import { getUserByEmail, loginUser } from '../database';
import { showAlert } from '../utils/dialogs';
import { isValidEmail, normalizeEmail } from '../utils/validators';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [errorModalVisible, setErrorModalVisible] = useState(false);

  const showError = (message) => {
    setError(message);
    setErrorModalVisible(true);
  };

  const handleLogin = async () => {
    setError('');
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail) {
      showError('Informe o seu email.');
      return;
    }
    if (!isValidEmail(normalizedEmail)) {
      showError('Informe um email válido.');
      return;
    }
    if (!senha) {
      showError('Informe a sua senha.');
      return;
    }

    try {
      const existingUser = await getUserByEmail(normalizedEmail);
      if (!existingUser) {
        showError('Email não cadastrado.');
        return;
      }

      const user = await loginUser(normalizedEmail, senha);
      showAlert('Bem-vindo!', `Login realizado com sucesso, ${user.nome}.`);
      navigation.replace('Home', { email: user.email });
    } catch {
      showError('Senha incorreta.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <View style={styles.logoWrapper}>
            <AnimatedLogo style={styles.logo} />
          </View>

          <Text style={styles.heading}>Entrar na sua conta</Text>
          <Text style={styles.subheading}>
            Acesse sua grade horária e eventos da turma
          </Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              placeholder="nome@escola.com"
              placeholderTextColor={COLORS.textMuted}
              style={styles.textInput}
              onChangeText={setEmail}
              value={email}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Senha</Text>
              <TouchableOpacity onPress={() => setShowPassword((prev) => !prev)}>
                <Text style={styles.toggleText}>
                  {showPassword ? 'Ocultar' : 'Mostrar'}
                </Text>
              </TouchableOpacity>
            </View>
            <TextInput
              secureTextEntry={!showPassword}
              placeholder="Sua senha"
              placeholderTextColor={COLORS.textMuted}
              style={styles.textInput}
              onChangeText={setSenha}
              value={senha}
            />
          </View>

          <TouchableOpacity
            style={styles.btnLogin}
            onPress={handleLogin}
            activeOpacity={0.85}
          >
            <Text style={styles.btnText}>Entrar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => navigation.navigate('Cadastro')}
          >
            <Text style={styles.linkText}>
              Não possui uma conta?{' '}
              <Text style={styles.linkHighlight}>Cadastre-se</Text>
            </Text>
          </TouchableOpacity>
        </View>

        <ErrorModal
          visible={errorModalVisible}
          message={error}
          onClose={() => setErrorModalVisible(false)}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    padding: SPACING.xxl,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  logoWrapper: {
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  logo: {
    marginTop: 0,
    marginBottom: SPACING.sm,
    width: 240,
    height: 64,
  },
  heading: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  subheading: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xs,
    marginBottom: SPACING.xl,
  },
  fieldGroup: {
    marginBottom: SPACING.lg,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 6,
  },
  toggleText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 6,
  },
  textInput: {
    width: '100%',
    height: 48,
    backgroundColor: COLORS.inputBg,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  btnLogin: {
    width: '100%',
    height: 48,
    backgroundColor: COLORS.primary,
    borderRadius: RADII.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  btnText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: FONT_SIZES.md,
  },
  linkButton: {
    marginTop: SPACING.xl,
    alignItems: 'center',
  },
  linkText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
  },
  linkHighlight: {
    color: COLORS.primary,
    fontWeight: '700',
  },
});
