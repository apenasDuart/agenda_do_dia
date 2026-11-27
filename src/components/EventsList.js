import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, FONT_SIZES, RADII, SHADOWS, SPACING } from '../constants/theme';

const MONTHS_PT = [
  'JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN',
  'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ',
];

const parseDateBadge = (dateStr) => {
  const match = String(dateStr || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return { day: '--', month: 'EVT', full: dateStr || '' };
  }
  const monthIdx = parseInt(match[2], 10) - 1;
  return {
    day: match[3],
    month: MONTHS_PT[monthIdx] || match[2],
    full: `${match[3]}/${match[2]}/${match[1]}`,
  };
};

export default function EventsList({ events, canEdit, onAdd, onDelete }) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Próximos Eventos</Text>
          <Text style={styles.subtitle}>
            {events.length} {events.length === 1 ? 'evento agendado' : 'eventos agendados'}
          </Text>
        </View>
        {canEdit && (
          <TouchableOpacity style={styles.addButton} onPress={onAdd} activeOpacity={0.85}>
            <Text style={styles.addButtonText}>+ Evento</Text>
          </TouchableOpacity>
        )}
      </View>

      {events.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyMessage}>Nenhum evento disponível no momento.</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {events.map((item) => {
            const badge = parseDateBadge(item.date);
            return (
              <View key={item.id.toString()} style={styles.eventCard}>
                <View style={styles.dateBadge}>
                  <Text style={styles.dateDay}>{badge.day}</Text>
                  <Text style={styles.dateMonth}>{badge.month}</Text>
                </View>

                <View style={styles.eventInfo}>
                  <Text style={styles.eventTitle}>{item.title}</Text>
                  <Text style={styles.eventDate}>{badge.full}</Text>
                </View>

                {canEdit && (
                  <TouchableOpacity
                    onPress={() => onDelete(item.id)}
                    style={styles.deleteButton}
                    accessibilityLabel="Excluir evento"
                  >
                    <Text style={styles.deleteText}>🗑️</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  addButton: {
    backgroundColor: COLORS.success,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.md,
  },
  addButtonText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: FONT_SIZES.xs,
  },
  list: {
    gap: SPACING.md,
  },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.md,
  },
  dateBadge: {
    width: 52,
    height: 52,
    borderRadius: RADII.md,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateDay: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '800',
    color: COLORS.primaryDark,
    lineHeight: 20,
  },
  dateMonth: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  eventInfo: {
    flex: 1,
  },
  eventTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  eventDate: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: 3,
  },
  deleteButton: {
    padding: 8,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  deleteText: {
    fontSize: 14,
  },
  emptyState: {
    padding: SPACING.xxl,
    alignItems: 'center',
  },
  emptyMessage: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
});
