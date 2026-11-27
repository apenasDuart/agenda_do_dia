import { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, FONT_SIZES, RADII, SHADOWS, SPACING } from '../constants/theme';
import { useResponsive } from '../hooks/useResponsive';

const WEEKDAYS = [
  { key: 'monday', short: 'Seg', label: 'Segunda' },
  { key: 'tuesday', short: 'Ter', label: 'Terça' },
  { key: 'wednesday', short: 'Qua', label: 'Quarta' },
  { key: 'thursday', short: 'Qui', label: 'Quinta' },
  { key: 'friday', short: 'Sex', label: 'Sexta' },
];

const getDefaultDayKey = () => {
  const day = new Date().getDay(); // 0=Dom, 1=Seg ... 5=Sex, 6=Sab
  if (day >= 1 && day <= 5) {
    return WEEKDAYS[day - 1].key;
  }
  return 'monday';
};

const isBreakRow = (item) => {
  const values = [item.monday, item.tuesday, item.wednesday, item.thursday, item.friday];
  return values.some((v) => String(v || '').toLowerCase().includes('intervalo'));
};

export default function ScheduleTable({
  schedule,
  canEdit,
  onAdd,
  onEdit,
  onDelete,
}) {
  const { isDesktop } = useResponsive();
  const [selectedDay, setSelectedDay] = useState(getDefaultDayKey);

  const selectedDayInfo = useMemo(
    () => WEEKDAYS.find((d) => d.key === selectedDay) || WEEKDAYS[0],
    [selectedDay]
  );

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Grade Horária</Text>
          <Text style={styles.subtitle}>
            {isDesktop
              ? 'Visualização semanal completa'
              : `Aulas de ${selectedDayInfo.label}-feira`}
          </Text>
        </View>
        {canEdit && (
          <TouchableOpacity style={styles.addButton} onPress={onAdd} activeOpacity={0.85}>
            <Text style={styles.addButtonText}>+ Novo Horário</Text>
          </TouchableOpacity>
        )}
      </View>

      {isDesktop ? (
        <View style={styles.desktopTable}>
          <View style={styles.tableHeader}>
            <Text style={[styles.headerCell, styles.timeCol]}>Horário</Text>
            {WEEKDAYS.map((day) => (
              <Text key={day.key} style={[styles.headerCell, styles.dayCol]}>
                {day.label}
              </Text>
            ))}
            {canEdit && <Text style={[styles.headerCell, styles.actionCol]}>Ações</Text>}
          </View>

          {schedule.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>Nenhum horário cadastrado para esta turma.</Text>
            </View>
          ) : (
            schedule.map((item, idx) => {
              const isBreak = isBreakRow(item);
              return (
                <View
                  key={item.id.toString()}
                  style={[
                    styles.tableRow,
                    idx % 2 === 1 && styles.tableRowAlt,
                    isBreak && styles.breakRow,
                  ]}
                >
                  <View style={[styles.cellWrapper, styles.timeCol]}>
                    <Text style={styles.timeText}>{item.time}</Text>
                  </View>

                  {WEEKDAYS.map((day) => {
                    const subject = item[day.key] || '-';
                    const cellIsBreak = String(subject).toLowerCase().includes('intervalo');
                    return (
                      <View key={day.key} style={[styles.cellWrapper, styles.dayCol]}>
                        <View
                          style={[
                            styles.subjectPill,
                            cellIsBreak && styles.breakPill,
                            subject === '-' && styles.emptyPill,
                          ]}
                        >
                          <Text
                            style={[
                              styles.subjectText,
                              cellIsBreak && styles.breakText,
                              subject === '-' && styles.emptySubjectText,
                            ]}
                            numberOfLines={1}
                          >
                            {subject}
                          </Text>
                        </View>
                      </View>
                    );
                  })}

                  {canEdit && (
                    <View style={[styles.actionCol, styles.actionButtons]}>
                      <TouchableOpacity
                        onPress={() => onEdit(item)}
                        style={styles.iconBtn}
                        accessibilityLabel="Editar horário"
                      >
                        <Text style={styles.iconText}>✏️</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => onDelete(item.id)}
                        style={[styles.iconBtn, styles.deleteBtn]}
                        accessibilityLabel="Excluir horário"
                      >
                        <Text style={styles.iconText}>🗑️</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            })
          )}
        </View>
      ) : (
        <View>
          {/* Seletor de dias da semana para celular (sem scroll horizontal na tabela) */}
          <View style={styles.dayTabs}>
            {WEEKDAYS.map((day) => {
              const active = day.key === selectedDay;
              return (
                <TouchableOpacity
                  key={day.key}
                  style={[styles.dayTab, active && styles.dayTabActive]}
                  onPress={() => setSelectedDay(day.key)}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.dayTabText, active && styles.dayTabTextActive]}>
                    {day.short}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {schedule.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>Nenhum horário cadastrado para esta turma.</Text>
            </View>
          ) : (
            <View style={styles.mobileList}>
              {schedule.map((item) => {
                const subject = item[selectedDay] || '-';
                const isBreak = String(subject).toLowerCase().includes('intervalo');

                return (
                  <View
                    key={item.id.toString()}
                    style={[styles.mobileItem, isBreak && styles.mobileItemBreak]}
                  >
                    <View style={[styles.mobileTimeBadge, isBreak && styles.mobileTimeBreak]}>
                      <Text
                        style={[
                          styles.mobileTimeText,
                          isBreak && styles.mobileTimeBreakText,
                        ]}
                      >
                        {item.time}
                      </Text>
                    </View>

                    <View style={styles.mobileSubjectWrap}>
                      <Text
                        style={[
                          styles.mobileSubject,
                          isBreak && styles.breakText,
                        ]}
                      >
                        {subject}
                      </Text>
                    </View>

                    {canEdit && (
                      <View style={styles.mobileActions}>
                        <TouchableOpacity
                          onPress={() => onEdit(item)}
                          style={styles.iconBtn}
                        >
                          <Text style={styles.iconText}>✏️</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => onDelete(item.id)}
                          style={[styles.iconBtn, styles.deleteBtn]}
                        >
                          <Text style={styles.iconText}>🗑️</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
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
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.md,
  },
  addButtonText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: FONT_SIZES.xs,
  },
  desktopTable: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.lg,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: COLORS.tableHeaderBg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  headerCell: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  timeCol: {
    flex: 1.25,
  },
  dayCol: {
    flex: 1,
  },
  actionCol: {
    flex: 0.9,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  tableRowAlt: {
    backgroundColor: COLORS.surfaceAlt,
  },
  breakRow: {
    backgroundColor: COLORS.warningSoft,
  },
  cellWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  timeText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.text,
  },
  subjectPill: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.round,
    maxWidth: '100%',
  },
  subjectText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  breakPill: {
    backgroundColor: COLORS.warningSoft,
  },
  breakText: {
    color: COLORS.warning,
    fontWeight: '700',
  },
  emptyPill: {
    backgroundColor: 'transparent',
  },
  emptySubjectText: {
    color: COLORS.textMuted,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  iconBtn: {
    padding: 6,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  deleteBtn: {
    backgroundColor: COLORS.dangerSoft,
    borderColor: '#FECACA',
  },
  iconText: {
    fontSize: 13,
  },
  dayTabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: RADII.md,
    padding: 4,
    marginBottom: SPACING.md,
    gap: 4,
  },
  dayTab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: RADII.sm,
    alignItems: 'center',
  },
  dayTabActive: {
    backgroundColor: COLORS.primary,
    ...SHADOWS.card,
  },
  dayTabText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  dayTabTextActive: {
    color: COLORS.white,
    fontWeight: '700',
  },
  mobileList: {
    gap: SPACING.sm,
  },
  mobileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADII.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.md,
  },
  mobileItemBreak: {
    backgroundColor: COLORS.warningSoft,
    borderColor: '#FDE68A',
  },
  mobileTimeBadge: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.sm,
    minWidth: 96,
    alignItems: 'center',
  },
  mobileTimeBreak: {
    backgroundColor: '#FDE68A',
  },
  mobileTimeText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  mobileTimeBreakText: {
    color: COLORS.warning,
  },
  mobileSubjectWrap: {
    flex: 1,
  },
  mobileSubject: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  mobileActions: {
    flexDirection: 'row',
    gap: 6,
  },
  emptyState: {
    padding: SPACING.xxl,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.sm,
    textAlign: 'center',
  },
});
