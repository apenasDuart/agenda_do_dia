import { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS, FONT_SIZES, RADII, SHADOWS, SPACING } from '../constants/theme';
import { showAlert, showConfirm } from '../utils/dialogs';
import {
  PASSWORD_RULES_MESSAGE,
  isValidEmail,
  isValidPassword,
  normalizeEmail,
} from '../utils/validators';

const DEFAULT_AVATAR = require('../../assets/default-avatar.png');

export default function ProfileModal({
  visible,
  user,
  onClose,
  onPickImage,
  onUpdateDetails,
  onChangePassword,
  onLogout,
}) {
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  useEffect(() => {
    if (visible && user) {
      setNewName(user.nome || '');
      setNewEmail(user.email || '');
      setOldPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    }
  }, [visible, user]);

  const handleSaveDetails = () => {
    const trimmedName = newName.trim();
    const normalizedNewEmail = normalizeEmail(newEmail);

    if (!normalizedNewEmail) {
      showAlert('Erro', 'Campo de email não pode estar vazio.');
      return;
    }
    if (!isValidEmail(normalizedNewEmail)) {
      showAlert('Erro', 'Email inválido. Por favor, insira um email válido.');
      return;
    }
    if (!trimmedName) {
      showAlert('Erro', 'Campo de nome não pode estar vazio.');
      return;
    }

    const emailChanged = normalizedNewEmail !== normalizeEmail(user.email);
    const nameChanged = trimmedName !== user.nome;

    if (!emailChanged && !nameChanged) {
      showAlert('Aviso', 'Nenhuma alteração detectada.');
      return;
    }

    showConfirm(
      'Confirmar Alterações',
      'Você tem certeza que deseja salvar as alterações no perfil?',
      () => onUpdateDetails(trimmedName, normalizedNewEmail, emailChanged)
    );
  };

  const handleSavePassword = async () => {
    if (!oldPassword || !newPassword || !confirmNewPassword) {
      showAlert('Erro', 'Todos os campos de senha devem ser preenchidos.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      showAlert('Erro', 'As senhas não coincidem. Por favor, insira novamente.');
      return;
    }
    if (!isValidPassword(newPassword)) {
      showAlert('Erro', PASSWORD_RULES_MESSAGE);
      return;
    }

    const success = await onChangePassword(oldPassword, newPassword);
    if (success) {
      setOldPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    }
  };

  return (
    <Modal animationType="fade" transparent visible={visible} onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.content}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.headerRow}>
              <Text style={styles.title}>Perfil do Usuário</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeIconBtn}>
                <Text style={styles.closeIconText}>✕</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={onPickImage} style={styles.avatarSection}>
              <Image
                source={user?.imageUrl ? { uri: user.imageUrl } : DEFAULT_AVATAR}
                style={styles.profileImage}
              />
              <Text style={styles.changePhotoText}>Alterar foto de perfil</Text>
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>Dados Pessoais</Text>
            <Text style={styles.label}>Nome</Text>
            <TextInput style={styles.input} value={newName} onChangeText={setNewName} />

            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={newEmail}
              onChangeText={setNewEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <TouchableOpacity onPress={handleSaveDetails} style={styles.primaryButton}>
              <Text style={styles.buttonText}>Salvar Alterações</Text>
            </TouchableOpacity>

            <View style={styles.divider} />

            <Text style={styles.sectionTitle}>Segurança</Text>
            <TextInput
              style={styles.input}
              placeholder="Senha Antiga"
              placeholderTextColor={COLORS.textMuted}
              value={oldPassword}
              onChangeText={setOldPassword}
              secureTextEntry
            />
            <TextInput
              style={styles.input}
              placeholder="Nova Senha"
              placeholderTextColor={COLORS.textMuted}
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry
            />
            <TextInput
              style={styles.input}
              placeholder="Confirme Nova Senha"
              placeholderTextColor={COLORS.textMuted}
              value={confirmNewPassword}
              onChangeText={setConfirmNewPassword}
              secureTextEntry
            />

            <TouchableOpacity onPress={handleSavePassword} style={styles.primaryButton}>
              <Text style={styles.buttonText}>Alterar Senha</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={onLogout} style={styles.logoutButton}>
              <Text style={styles.buttonText}>Sair da Conta</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.overlay,
    padding: SPACING.xl,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '88%',
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    padding: SPACING.xxl,
    ...SHADOWS.modal,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  closeIconBtn: {
    width: 32,
    height: 32,
    borderRadius: RADII.round,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeIconText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  profileImage: {
    width: 88,
    height: 88,
    borderRadius: RADII.round,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: COLORS.primarySoft,
  },
  changePhotoText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: FONT_SIZES.sm,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  label: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    marginBottom: 4,
    color: COLORS.textSecondary,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.inputBg,
    borderRadius: RADII.md,
    padding: 11,
    marginBottom: 10,
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.lg,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: RADII.md,
    alignItems: 'center',
    marginTop: 4,
  },
  logoutButton: {
    backgroundColor: COLORS.danger,
    paddingVertical: 12,
    borderRadius: RADII.md,
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  buttonText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: FONT_SIZES.md,
  },
});
