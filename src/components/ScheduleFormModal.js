import { useEffect, useState } from 'react';
import {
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
import { showAlert } from '../utils/dialogs';

export default function ScheduleFormModal({ visible, initialItem, onSave, onClose }) {
  const [time, setTime] = useState('');
  const [monday, setMonday] = useState('');
  const [tuesday, setTuesday] = useState('');
  const [wednesday, setWednesday] = useState('');
  const [thursday, setThursday] = useState('');
  const [friday, setFriday] = useState('');

  useEffect(() => {
    if (visible) {
      setTime(initialItem?.time || '');
      setMonday(initialItem?.monday || '');
      setTuesday(initialItem?.tuesday || '');
      setWednesday(initialItem?.wednesday || '');
      setThursday(initialItem?.thursday || '');
      setFriday(initialItem?.friday || '');
    }
  }, [visible, initialItem]);

  const handleSubmit = () => {
    if (!time.trim() || !monday.trim() || !tuesday.trim()) {
      showAlert('Campos obrigatórios', 'Preencha ao menos Horário, Segunda e Terça.');
      return;
    }

    onSave({
      id: initialItem?.id,
      time: time.trim(),
      monday: monday.trim(),
      tuesday: tuesday.trim(),
      wednesday: wednesday.trim(),
      thursday: thursday.trim(),
      friday: friday.trim(),
    });
  };

  return (
    <Modal animationType="fade" transparent visible={visible} onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.content}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.title}>
              {initialItem ? 'Editar Horário' : 'Novo Horário'}
            </Text>

            <Text style={styles.label}>Horário *</Text>
            <TextInput
              style={styles.input}
              value={time}
              onChangeText={setTime}
              placeholder="Ex: 7:00 - 7:50"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.label}>Segunda *</Text>
            <TextInput
              style={styles.input}
              value={monday}
              onChangeText={setMonday}
              placeholder="Disciplina"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.label}>Terça *</Text>
            <TextInput
              style={styles.input}
              value={tuesday}
              onChangeText={setTuesday}
              placeholder="Disciplina"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.label}>Quarta</Text>
            <TextInput
              style={styles.input}
              value={wednesday}
              onChangeText={setWednesday}
              placeholder="Disciplina"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.label}>Quinta</Text>
            <TextInput
              style={styles.input}
              value={thursday}
              onChangeText={setThursday}
              placeholder="Disciplina"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.label}>Sexta</Text>
            <TextInput
              style={styles.input}
              value={friday}
              onChangeText={setFriday}
              placeholder="Disciplina"
              placeholderTextColor={COLORS.textMuted}
            />

            <View style={styles.actions}>
              <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
                <Text style={styles.cancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSubmit} style={styles.confirmButton}>
                <Text style={styles.confirmText}>Salvar</Text>
              </TouchableOpacity>
            </View>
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
    maxWidth: 460,
    maxHeight: '85%',
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    padding: SPACING.xxl,
    ...SHADOWS.modal,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    marginBottom: SPACING.lg,
    textAlign: 'center',
    color: COLORS.text,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    marginBottom: 4,
    color: COLORS.text,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.inputBg,
    borderRadius: RADII.md,
    padding: 12,
    marginBottom: 12,
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.sm,
  },
  confirmButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: RADII.md,
    alignItems: 'center',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingVertical: 12,
    borderRadius: RADII.md,
    alignItems: 'center',
  },
  confirmText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: FONT_SIZES.md,
  },
  cancelText: {
    color: COLORS.textSecondary,
    fontWeight: '700',
    fontSize: FONT_SIZES.md,
  },
});
