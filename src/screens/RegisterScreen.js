import { StatusBar } from 'expo-status-bar';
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
import SelectionModal from '../components/SelectionModal';
import { TURMAS, USER_TYPES } from '../constants/options';
import { COLORS, FONT_SIZES, RADII, SHADOWS, SPACING } from '../constants/theme';
import { registerUser } from '../database';
import { showAlert } from '../utils/dialogs';
import {
  PASSWORD_RULES_MESSAGE,
  isValidEmail,
  isValidPassword,
  normalizeEmail,
} from '../utils/validators';

export default function RegisterScreen({ navigation }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [turma, setTurma] = useState('');
  const [tipoUsuario, setTipoUsuario] = useState(USER_TYPES[0]);
  const [error, setError] = useState('');
  const [turmaModalVisible, setTurmaModalVisible] = useState(false);
  const [tipoUsuarioModalVisible, setTipoUsuarioModalVisible] = useState(false);
  const [errorModalVisible, setErrorModalVisible] = useState(false);

  const showError = (message) => {
    setError(message);
    setErrorModalVisible(true);
  };

  const handleRegister = async () => {
    const trimmedName = nome.trim();
    const normalizedEmail = normalizeEmail(email);

    if (!trimmedName || !normalizedEmail || !senha || !confirmarSenha || !turma || !tipoUsuario) {
      showError('Por favor, preencha todos os campos.');
      return;
    }

    if (!isValidEmail(normalizedEmail)) {
      showError('Por favor, insira um email válido.');
      return;
    }

    if (senha !== confirmarSenha) {
      showError('As senhas não coincidem.');
      return;
    }

    if (!isValidPassword(senha)) {
      showError(PASSWORD_RULES_MESSAGE);
      return;
    }

    try {
      await registerUser(trimmedName, normalizedEmail, senha, turma, tipoUsuario.value);
      showAlert('Sucesso', 'Usuário cadastrado com sucesso!');
      navigation.navigate('Login');
    } catch (err) {
      if (err.message === 'Email já cadastrado') {
        showError('Este email já está cadastrado. Tente usar outro.');
      } else {
        console.error('Erro inesperado ao cadastrar:', err);
        showError('Erro ao cadastrar. Tente novamente.');
      }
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
        <StatusBar style="dark" />
        <View style={styles.card}>
          <View style={styles.logoWrapper}>
            <AnimatedLogo style={styles.logo} />
          </View>

          <Text style={styles.heading}>Criar nova conta</Text>
          <Text style={styles.subheading}>
            Preencha seus dados para acessar a agenda
          </Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Nome completo</Text>
            <TextInput
              placeholder="Digite seu nome"
              placeholderTextColor={COLORS.textMuted}
              style={styles.textInput}
              onChangeText={setNome}
              value={nome}
            />
          </View>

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

          <View style={styles.rowFields}>
            <View style={[styles.fieldGroup, styles.halfField]}>
              <Text style={styles.label}>Senha</Text>
              <TextInput
                secureTextEntry
                placeholder="Mín. 8 caracteres"
                placeholderTextColor={COLORS.textMuted}
                style={styles.textInput}
                onChangeText={setSenha}
                value={senha}
              />
            </View>

            <View style={[styles.fieldGroup, styles.halfField]}>
              <Text style={styles.label}>Confirmar senha</Text>
              <TextInput
                secureTextEntry
                placeholder="Repita a senha"
                placeholderTextColor={COLORS.textMuted}
                style={styles.textInput}
                onChangeText={setConfirmarSenha}
                value={confirmarSenha}
              />
            </View>
          </View>

          <View style={styles.rowFields}>
            <View style={[styles.fieldGroup, styles.halfField]}>
              <Text style={styles.label}>Perfil</Text>
              <TouchableOpacity
                style={styles.selectorButton}
                onPress={() => setTipoUsuarioModalVisible(true)}
              >
                <Text style={styles.selectorText}>
                  {tipoUsuario?.nome || 'Selecionar'}
                </Text>
                <Text style={styles.selectorChevron}>▾</Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.fieldGroup, styles.halfField]}>
              <Text style={styles.label}>Turma</Text>
              <TouchableOpacity
                style={styles.selectorButton}
                onPress={() => setTurmaModalVisible(true)}
              >
                <Text style={[styles.selectorText, !turma && styles.placeholderText]}>
                  {turma || 'Selecionar'}
                </Text>
                <Text style={styles.selectorChevron}>▾</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={styles.btnCadastro}
            onPress={handleRegister}
            activeOpacity={0.85}
          >
            <Text style={styles.btnText}>Cadastrar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.linkText}>
              Já possui uma conta? <Text style={styles.linkHighlight}>Fazer login</Text>
            </Text>
          </TouchableOpacity>
        </View>

        <SelectionModal
          visible={tipoUsuarioModalVisible}
          title="Selecione seu perfil"
          items={USER_TYPES}
          onSelect={(item) => setTipoUsuario(item)}
          onClose={() => setTipoUsuarioModalVisible(false)}
        />

        <SelectionModal
          visible={turmaModalVisible}
          title="Selecione sua turma"
          items={TURMAS}
          onSelect={(item) => setTurma(item.nome)}
          onClose={() => setTurmaModalVisible(false)}
        />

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
    maxWidth: 480,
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
    width: 220,
    height: 58,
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
  rowFields: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  halfField: {
    flex: 1,
  },
  fieldGroup: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 6,
  },
  textInput: {
    width: '100%',
    height: 46,
    backgroundColor: COLORS.inputBg,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  selectorButton: {
    width: '100%',
    height: 46,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectorText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    fontWeight: '600',
  },
  placeholderText: {
    color: COLORS.textMuted,
    fontWeight: '400',
  },
  selectorChevron: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
  },
  btnCadastro: {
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
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  linkHighlight: {
    fontWeight: '700',
    color: COLORS.primary,
  },
});
