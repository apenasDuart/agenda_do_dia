import * as ImagePicker from 'expo-image-picker';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import EventFormModal from '../components/EventFormModal';
import EventsList from '../components/EventsList';
import ProfileModal from '../components/ProfileModal';
import ScheduleFormModal from '../components/ScheduleFormModal';
import ScheduleTable from '../components/ScheduleTable';
import { ROLES } from '../constants/options';
import { COLORS, FONT_SIZES, RADII, SHADOWS, SPACING } from '../constants/theme';
import {
  addEvent,
  addSchedule,
  deleteEvent,
  deleteSchedule,
  getEventsByTurma,
  getScheduleByTurma,
  getUserByEmail,
  updatePassword,
  updateSchedule,
  updateUserDetails,
  updateUserImage,
} from '../database';
import { useResponsive } from '../hooks/useResponsive';
import { showAlert, showConfirm } from '../utils/dialogs';

const DEFAULT_AVATAR = require('../../assets/default-avatar.png');

export default function HomeScreen({ route, navigation }) {
  const { isDesktop } = useResponsive();
  const [user, setUser] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [scheduleModalVisible, setScheduleModalVisible] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [eventModalVisible, setEventModalVisible] = useState(false);

  const canEdit = user?.tipo_usuario && user.tipo_usuario !== ROLES.ALUNO;

  const handleLogout = useCallback(() => {
    setProfileModalVisible(false);
    setUser(null);
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  }, [navigation]);

  const loadSchedule = useCallback(async (turma) => {
    try {
      const data = await getScheduleByTurma(turma);
      setSchedule(data);
    } catch (error) {
      console.error('Erro ao carregar horário:', error);
      setSchedule([]);
    }
  }, []);

  const loadEvents = useCallback(async (turma) => {
    try {
      const data = await getEventsByTurma(turma);
      setEvents(data);
    } catch (error) {
      console.error('Erro ao carregar eventos:', error);
      setEvents([]);
    }
  }, []);

  const loadUserData = useCallback(
    async (emailParam) => {
      const targetEmail = emailParam || route?.params?.email;
      if (!targetEmail) {
        handleLogout();
        setLoading(false);
        return;
      }

      try {
        const userData = await getUserByEmail(targetEmail);
        if (!userData) {
          handleLogout();
          return;
        }
        setUser(userData);
        await Promise.all([loadSchedule(userData.turma), loadEvents(userData.turma)]);
      } catch (error) {
        console.error('Erro ao carregar dados do usuário:', error);
      } finally {
        setLoading(false);
      }
    },
    [route?.params?.email, handleLogout, loadSchedule, loadEvents]
  );

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showAlert('Permissão necessária', 'Precisamos de permissão para acessar suas fotos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets?.length > 0) {
      const imageUrl = result.assets[0].uri;
      try {
        await updateUserImage(user.email, imageUrl);
        await loadUserData(user.email);
      } catch (error) {
        console.error('Erro ao atualizar a imagem:', error);
        showAlert('Erro', 'Não foi possível atualizar a imagem. Tente novamente.');
      }
    }
  };

  const handleUpdateUser = async (newName, newEmail, emailChanged) => {
    try {
      await updateUserDetails(user.id, newName, newEmail);
      setUser((prev) => ({ ...prev, nome: newName, email: newEmail }));
      showAlert('Sucesso', 'Detalhes do usuário atualizados com sucesso!');

      if (emailChanged) {
        handleLogout();
      }
    } catch (error) {
      console.error('Erro ao atualizar os detalhes do usuário:', error);
      if (error.message?.includes('Email já cadastrado por outro usuário')) {
        showAlert('Erro', 'Esse email já está em uso. Por favor, insira um email diferente.');
      } else {
        showAlert('Erro', 'Erro ao atualizar os detalhes do usuário. Tente novamente.');
      }
    }
  };

  const handleChangePassword = async (oldPassword, newPassword) => {
    try {
      await updatePassword(user.email, oldPassword, newPassword);
      showAlert('Sucesso', 'Senha alterada com sucesso!');
      handleLogout();
      return true;
    } catch (error) {
      showAlert('Erro', `Erro ao alterar a senha: ${error.message}`);
      return false;
    }
  };

  const handleOpenNewSchedule = () => {
    setEditingSchedule(null);
    setScheduleModalVisible(true);
  };

  const handleOpenEditSchedule = (item) => {
    setEditingSchedule(item);
    setScheduleModalVisible(true);
  };

  const handleSaveSchedule = async (formValues) => {
    try {
      if (formValues.id) {
        await updateSchedule(
          formValues.id,
          user.turma,
          formValues.time,
          formValues.monday,
          formValues.tuesday,
          formValues.wednesday,
          formValues.thursday,
          formValues.friday
        );
        showAlert('Sucesso', 'Horário atualizado com sucesso!');
      } else {
        await addSchedule(
          user.turma,
          formValues.time,
          formValues.monday,
          formValues.tuesday,
          formValues.wednesday,
          formValues.thursday,
          formValues.friday
        );
        showAlert('Sucesso', 'Horário adicionado com sucesso!');
      }
      setScheduleModalVisible(false);
      await loadSchedule(user.turma);
    } catch (error) {
      console.error('Erro ao salvar horário:', error);
      showAlert('Erro', 'Não foi possível salvar o horário.');
    }
  };

  const handleDeleteSchedule = (id) => {
    showConfirm('Confirmar Exclusão', 'Tem certeza que deseja deletar este horário?', async () => {
      try {
        await deleteSchedule(id);
        await loadSchedule(user.turma);
        showAlert('Sucesso', 'Horário deletado com sucesso!');
      } catch (error) {
        console.error('Erro ao deletar horário:', error);
        showAlert('Erro', 'Não foi possível deletar o horário.');
      }
    });
  };

  const handleSaveEvent = async ({ title, date }) => {
    try {
      await addEvent(user.turma, title, date);
      setEventModalVisible(false);
      await loadEvents(user.turma);
      showAlert('Sucesso', 'Evento adicionado com sucesso!');
    } catch (error) {
      console.error('Erro ao adicionar evento:', error);
      showAlert('Erro', 'Não foi possível adicionar o evento.');
    }
  };

  const handleDeleteEvent = (id) => {
    showConfirm('Confirmar Exclusão', 'Tem certeza que deseja deletar este evento?', async () => {
      try {
        await deleteEvent(id);
        await loadEvents(user.turma);
        showAlert('Sucesso', 'Evento deletado com sucesso!');
      } catch (error) {
        console.error('Erro ao deletar evento:', error);
        showAlert('Erro', 'Não foi possível deletar o evento.');
      }
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const nextEvent = events[0];

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      {/* Top Navigation Header */}
      <View style={styles.topBar}>
        <View style={styles.topBarInner}>
          <View>
            <Text style={styles.brandTitle}>Agenda do Dia</Text>
            <View style={styles.badgeRow}>
              <View style={styles.turmaBadge}>
                <Text style={styles.turmaBadgeText}>{user?.turma}</Text>
              </View>
              <Text style={styles.roleText}>{user?.tipo_usuario?.toUpperCase()}</Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => setProfileModalVisible(true)}
            style={styles.profilePill}
            activeOpacity={0.85}
            accessibilityLabel="Abrir perfil do usuário"
          >
            <Image
              source={user?.imageUrl ? { uri: user.imageUrl } : DEFAULT_AVATAR}
              style={styles.avatar}
            />
            <View style={styles.profileTextWrap}>
              <Text style={styles.profileName} numberOfLines={1}>
                {user?.nome}
              </Text>
              <Text style={styles.profileHint}>Meu perfil</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Summary Strip */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Turma Atual</Text>
              <Text style={styles.statValue}>{user?.turma}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Horários</Text>
              <Text style={styles.statValue}>{schedule.length} faixas</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Próximo Evento</Text>
              <Text style={styles.statValue} numberOfLines={1}>
                {nextEvent ? nextEvent.title : 'Nenhum'}
              </Text>
            </View>
          </View>

          {/* Main Responsive Grid */}
          <View style={[styles.mainGrid, isDesktop && styles.mainGridDesktop]}>
            <View style={isDesktop ? styles.desktopMainCol : styles.mobileSection}>
              <ScheduleTable
                schedule={schedule}
                canEdit={canEdit}
                onAdd={handleOpenNewSchedule}
                onEdit={handleOpenEditSchedule}
                onDelete={handleDeleteSchedule}
              />
            </View>

            <View style={isDesktop ? styles.desktopSideCol : styles.mobileSection}>
              <EventsList
                events={events}
                canEdit={canEdit}
                onAdd={() => setEventModalVisible(true)}
                onDelete={handleDeleteEvent}
              />
            </View>
          </View>
        </View>
      </ScrollView>

      <ProfileModal
        visible={profileModalVisible}
        user={user}
        onClose={() => setProfileModalVisible(false)}
        onPickImage={handlePickImage}
        onUpdateDetails={handleUpdateUser}
        onChangePassword={handleChangePassword}
        onLogout={handleLogout}
      />

      <ScheduleFormModal
        visible={scheduleModalVisible}
        initialItem={editingSchedule}
        onSave={handleSaveSchedule}
        onClose={() => setScheduleModalVisible(false)}
      />

      <EventFormModal
        visible={eventModalVisible}
        onSave={handleSaveEvent}
        onClose={() => setEventModalVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  topBar: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.md,
    paddingHorizontal: SPACING.lg,
    ...SHADOWS.card,
  },
  topBarInner: {
    width: '100%',
    maxWidth: 1280,
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.md,
  },
  brandTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
    color: COLORS.text,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: 4,
  },
  turmaBadge: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADII.round,
  },
  turmaBadgeText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  roleText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  profilePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.round,
    paddingVertical: 5,
    paddingLeft: 6,
    paddingRight: 14,
    gap: 10,
    maxWidth: 210,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: RADII.round,
  },
  profileTextWrap: {
    flexShrink: 1,
  },
  profileName: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.text,
  },
  profileHint: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: '600',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  container: {
    width: '100%',
    maxWidth: 1280,
    alignSelf: 'center',
    gap: SPACING.lg,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  statCard: {
    flex: 1,
    minWidth: 140,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  statLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  statValue: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 4,
  },
  mainGrid: {
    gap: SPACING.lg,
  },
  mainGridDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  desktopMainCol: {
    flex: 2,
  },
  desktopSideCol: {
    flex: 1,
  },
  mobileSection: {
    width: '100%',
  },
});
