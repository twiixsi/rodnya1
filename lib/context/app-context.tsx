'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserProfile,
  Child,
  FamilyMember,
  Benefit,
  Institution,
  Specialist,
  UserDocument,
  FamilyEvent,
  NotificationItem,
  Conversation,
  ChatMessage,
  ModerationProposal,
  VaccineItem,
  DoctorAppointment,
  KindergartenQueueApplication,
  OnboardingProfile,
  FamilyPartner,
  FamilyTask,
  PartnerReward,
  RedeemedReward
} from '@/types';
import { calculatePregnancyStatus } from '@/lib/calculations/pregnancy';
import { lmpDateFromWeek } from '@/lib/constants/onboarding';
import {
  DEMO_FAMILY_PARTNERS,
  DEMO_FAMILY_TASKS
} from '@/lib/constants/social-guide';
import {
  INITIAL_USER,
  INITIAL_CHILDREN,
  INITIAL_FAMILY_MEMBERS,
  MOCK_BENEFITS,
  MOCK_INSTITUTIONS,
  MOCK_SPECIALISTS,
  MOCK_DOCUMENTS,
  MOCK_EVENTS,
  MOCK_NOTIFICATIONS,
  MOCK_CONVERSATIONS,
  MOCK_MESSAGES,
  MOCK_VACCINES,
  MOCK_KINDERGARTEN_APPLICATIONS,
  MOCK_DOCTOR_APPOINTMENTS
} from '@/lib/supabase/mock-data';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';

export type ViewMode = 'auto' | 'desktop' | 'mobile';

export const DEMO_ADMIN: UserProfile = {
  id: 'usr-admin-001',
  email: 'admin@rodnya.by',
  full_name: 'Администратор портала (Минтруд)',
  role: 'admin',
  region: 'г. Минск',
  avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
  created_at: '2026-01-01T08:00:00Z'
};

export const DEMO_SPECIALIST: UserProfile = {
  id: 'usr-spec-001',
  email: 'kovaleva@rodnya.by',
  full_name: 'Елена Михайловна Ковалёва',
  role: 'specialist',
  region: 'г. Минск',
  avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
  created_at: '2026-02-01T08:00:00Z'
};

interface AppContextType {
  // Device mode
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  isMobileLayout: boolean;

  // Supabase state
  isSupabaseConnected: boolean;

  // User & Auth
  user: UserProfile | null;
  isDemoUser: boolean;
  setUser: (user: UserProfile | null) => void;
  updateUserProfile: (updates: Partial<UserProfile>) => Promise<void>;
  switchUserRole: (role: 'user' | 'admin' | 'specialist') => void;
  logout: () => Promise<void>;

  // Family & Children
  childrenList: Child[];
  addChild: (child: Omit<Child, 'id' | 'user_id'>) => Promise<void>;
  deleteChild: (id: string) => Promise<void>;
  familyMembers: FamilyMember[];

  // Institutions & Favorites
  institutions: Institution[];
  favorites: string[];
  toggleFavorite: (institutionId: string) => Promise<void>;
  addInstitutionProposal: (proposal: Omit<ModerationProposal, 'id' | 'user_id' | 'user_name' | 'status' | 'created_at'>) => void;
  moderationProposals: ModerationProposal[];
  approveProposal: (proposalId: string) => void;
  rejectProposal: (proposalId: string) => void;

  // Checklists
  completedChecklistItems: string[];
  toggleChecklistItem: (itemId: string) => void;

  // Documents
  documents: UserDocument[];
  addDocument: (doc: Omit<UserDocument, 'id' | 'user_id' | 'uploaded_at'>) => Promise<void>;
  removeDocument: (id: string) => Promise<void>;

  // Calendar
  events: FamilyEvent[];
  addEvent: (event: Omit<FamilyEvent, 'id' | 'user_id'>) => Promise<void>;
  toggleEventCompleted: (id: string) => Promise<void>;

  // Notifications
  notifications: NotificationItem[];
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  unreadNotificationsCount: number;

  // Chat
  conversations: Conversation[];
  messages: ChatMessage[];
  unreadMessagesCount: number;
  sendMessage: (conversationId: string, content: string) => void;

  // Benefits
  benefits: Benefit[];
  updateBenefitAmount: (benefitId: string, newAmount: number) => void;

  // Vaccines (Национальный календарь прививок РБ)
  vaccines: VaccineItem[];
  toggleVaccineStatus: (id: string) => void;

  // Kindergarten queue
  kindergartenApplications: KindergartenQueueApplication[];

  // Doctor appointments
  doctorAppointments: DoctorAppointment[];
  addDoctorAppointment: (appointment: Omit<DoctorAppointment, 'id' | 'status'>) => void;

  // App Install / Download Modal
  isDownloadModalOpen: boolean;
  setIsDownloadModalOpen: (open: boolean) => void;
  canInstallPWA: boolean;
  triggerPWAInstall: () => Promise<void>;
  startCleanAccount: (userName?: string, userEmail?: string, region?: string) => void;

  // Games & Hearts ("Сердечки" + Семейное дерево + Сумка в роддом)
  heartsBalance: number;
  treeCareCount: number;
  hospitalBagPacked: boolean;
  addHearts: (amount: number) => void;
  waterFamilyTree: () => void;
  markHospitalBagPacked: () => void;

  // Семейный профиль для двоих и общие задачи
  activeFamilyId: string | null;
  familyPartners: FamilyPartner[];
  inviteFamilyPartner: (
    data: Omit<FamilyPartner, 'id' | 'status' | 'inviteCode' | 'invitedAt'>
  ) => FamilyPartner;
  joinFamilyByCode: (code: string) => Promise<{ ok: boolean; message: string; familyName?: string }>;
  removeFamilyPartner: (id: string) => void;
  familyTasks: FamilyTask[];
  addFamilyTask: (
    task: Omit<FamilyTask, 'id' | 'completed' | 'createdAt'>
  ) => void;
  toggleFamilyTask: (id: string) => void;
  deleteFamilyTask: (id: string) => void;

  // Бонусные «Сердечки» и витрина скидок партнёров
  redeemedRewards: RedeemedReward[];
  redeemPartnerReward: (reward: PartnerReward) => {
    ok: boolean;
    message?: string;
    redeemed?: RedeemedReward;
  };

  // Smart Start Onboarding
  onboardingProfile: OnboardingProfile | null;
  isOnboardingLoaded: boolean;
  isOnboardingOpen: boolean;
  setIsOnboardingOpen: (open: boolean) => void;
  saveOnboardingProfile: (data: Omit<OnboardingProfile, 'completedAt'>) => void;
  skipOnboarding: () => void;
  resetOnboarding: () => void;
  updatePregnancyLmpDate: (lmpDate: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  // View mode
  const [viewMode, setViewMode] = useState<ViewMode>('auto');
  const [isMobileScreen, setIsMobileScreen] = useState(false);

  // User & Auth state
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isDemoUser, setIsDemoUser] = useState<boolean>(false);

  // Core entities (defaults to empty arrays for real authenticated users)
  const [childrenList, setChildrenList] = useState<Child[]>([]);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [institutions, setInstitutions] = useState<Institution[]>(MOCK_INSTITUTIONS);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [completedChecklistItems, setCompletedChecklistItems] = useState<string[]>([]);
  const [documents, setDocuments] = useState<UserDocument[]>([]);
  const [events, setEvents] = useState<FamilyEvent[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [benefits, setBenefits] = useState<Benefit[]>(MOCK_BENEFITS);
  const [vaccines, setVaccines] = useState<VaccineItem[]>(MOCK_VACCINES);
  const [kindergartenApplications, setKindergartenApplications] = useState<KindergartenQueueApplication[]>(MOCK_KINDERGARTEN_APPLICATIONS);
  const [doctorAppointments, setDoctorAppointments] = useState<DoctorAppointment[]>(MOCK_DOCTOR_APPOINTMENTS);

  // App install & download modal state
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [canInstallPWA, setCanInstallPWA] = useState(false);

  // Games & Hearts state (isolated per user scope in localStorage)
  const [heartsBalance, setHeartsBalance] = useState<number>(0);
  const [treeCareCount, setTreeCareCount] = useState<number>(0);
  const [hospitalBagPacked, setHospitalBagPacked] = useState<boolean>(false);

  // Family sharing & partner rewards (synced with Supabase for real users, localStorage fallback for demo/guest)
  const [activeFamilyId, setActiveFamilyId] = useState<string | null>(null);
  const [familyPartners, setFamilyPartners] = useState<FamilyPartner[]>([]);
  const [familyTasks, setFamilyTasks] = useState<FamilyTask[]>([]);
  const [redeemedRewards, setRedeemedRewards] = useState<RedeemedReward[]>([]);

  // Smart Start Onboarding state (persisted in localStorage)
  const [onboardingProfile, setOnboardingProfile] = useState<OnboardingProfile | null>(null);
  const [isOnboardingLoaded, setIsOnboardingLoaded] = useState<boolean>(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);

  const getProgressScope = () => (isDemoUser ? 'demo' : user?.id || 'guest');

  const loadScopedProgress = (scope: string, defaultHearts = 0, defaultTree = 0) => {
    try {
      const savedHearts = localStorage.getItem(`rodnya_hearts_v2_${scope}`);
      const savedTree = localStorage.getItem(`rodnya_tree_v2_${scope}`);
      const savedBag = localStorage.getItem(`rodnya_bag_v2_${scope}`);
      const savedPartners = localStorage.getItem(`rodnya_partners_v1_${scope}`);
      const savedTasks = localStorage.getItem(`rodnya_tasks_v1_${scope}`);
      const savedRewards = localStorage.getItem(`rodnya_rewards_v1_${scope}`);

      setHeartsBalance(
        savedHearts !== null ? Math.max(0, Number(savedHearts) || 0) : defaultHearts
      );
      setTreeCareCount(
        savedTree !== null ? Math.max(0, Number(savedTree) || 0) : defaultTree
      );
      setHospitalBagPacked(savedBag === 'true');

      setFamilyPartners(
        savedPartners !== null
          ? (JSON.parse(savedPartners) as FamilyPartner[])
          : scope === 'demo'
          ? DEMO_FAMILY_PARTNERS
          : []
      );
      setFamilyTasks(
        savedTasks !== null
          ? (JSON.parse(savedTasks) as FamilyTask[])
          : scope === 'demo'
          ? DEMO_FAMILY_TASKS
          : []
      );
      setRedeemedRewards(
        savedRewards !== null
          ? (JSON.parse(savedRewards) as RedeemedReward[])
          : []
      );
    } catch {
      setHeartsBalance(defaultHearts);
      setTreeCareCount(defaultTree);
      setHospitalBagPacked(false);
      setFamilyPartners(scope === 'demo' ? DEMO_FAMILY_PARTNERS : []);
      setFamilyTasks(scope === 'demo' ? DEMO_FAMILY_TASKS : []);
      setRedeemedRewards([]);
    }
  };

  useEffect(() => {
    try {
      const savedOnboarding = localStorage.getItem('rodnya_onboarding_profile');
      if (savedOnboarding) {
        const parsed = JSON.parse(savedOnboarding) as OnboardingProfile;
        if (parsed && parsed.stage && parsed.priority && parsed.city) {
          setOnboardingProfile(parsed);
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      setIsOnboardingLoaded(true);
    }
  }, []);

  // Moderation proposals
  const [moderationProposals, setModerationProposals] = useState<ModerationProposal[]>([
    {
      id: 'prop-01',
      user_id: 'usr-bel-001',
      user_name: 'Анна Иванова',
      facility_name: 'Центральный детский парк им. Горького',
      category: 'accessible_space',
      address: 'ул. Фрунзе, 2',
      city: 'г. Минск',
      feature_type: 'mother_child_room',
      description: 'Открыта новая тёплая комната матери и ребёнка с пеленальным столиком и умывальником возле колеса обозрения.',
      status: 'pending',
      created_at: '2026-10-30T11:20:00Z'
    }
  ]);

  // Handle responsive screen resize
  useEffect(() => {
    const checkScreen = () => {
      setIsMobileScreen(window.innerWidth < 1024);
    };
    checkScreen();
    window.addEventListener('resize', checkScreen);
    return () => window.removeEventListener('resize', checkScreen);
  }, []);

  // Listen for PWA beforeinstallprompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setCanInstallPWA(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const triggerPWAInstall = async () => {
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const choiceResult = await deferredPrompt.userChoice;
        if (choiceResult.outcome === 'accepted') {
          setCanInstallPWA(false);
          setDeferredPrompt(null);
          setIsDownloadModalOpen(false);
        }
      } catch (err) {
        console.error('PWA install prompt error:', err);
        setIsDownloadModalOpen(true);
      }
    } else {
      // Открываем модальное окно с пошаговыми инструкциями для устройства пользователя
      setIsDownloadModalOpen(true);
    }
  };

  const toggleVaccineStatus = (id: string) => {
    setVaccines(prev => prev.map(v => {
      if (v.id === id) {
        const nextStatus = v.status === 'completed' ? 'scheduled' : 'completed';
        if (isSupabaseConfigured && supabase && user && !isDemoUser) {
          supabase
            .from('user_vaccines')
            .upsert(
              {
                user_id: user.id,
                family_id: activeFamilyId || null,
                vaccine_id: id,
                status: nextStatus,
                updated_at: new Date().toISOString(),
              },
              { onConflict: 'user_id,vaccine_id' }
            )
            .then(() => {});
        }
        return { ...v, status: nextStatus };
      }
      return v;
    }));
  };

  const addDoctorAppointment = (appointment: Omit<DoctorAppointment, 'id' | 'status'>) => {
    const tempId = `apt-${Date.now()}`;
    const newApt: DoctorAppointment = {
      ...appointment,
      id: tempId,
      status: 'confirmed'
    };
    setDoctorAppointments(prev => [newApt, ...prev]);

    if (isSupabaseConfigured && supabase && user && !isDemoUser) {
      supabase
        .from('doctor_appointments')
        .insert({
          user_id: user.id,
          family_id: activeFamilyId || null,
          specialist_id: appointment.specialist_id || null,
          doctor_name: appointment.doctor_name,
          specialty_label: appointment.specialty_label,
          institution_name: appointment.institution_name,
          child_name: appointment.child_name,
          appointment_date: appointment.date,
          appointment_time: appointment.time,
          type: appointment.type,
          notes: appointment.notes || null,
          status: 'confirmed',
        })
        .select('id')
        .single()
        .then(({ data }) => {
          if (data?.id) {
            setDoctorAppointments(prev => prev.map(a => (a.id === tempId ? { ...a, id: data.id } : a)));
          }
        });
    }

    // Автоматически добавляем запись в календарь семьи
    addEvent({
      title: `Приём врача: ${newApt.doctor_name}`,
      category: 'medical',
      date: newApt.date,
      time: newApt.time,
      child_name: newApt.child_name,
      location: newApt.institution_name,
      notes: newApt.notes || 'Запись через модуль «Здоровое поколение»',
      is_completed: false
    });

    // Уведомление для пользователя
    const notifTitle = 'Запись к врачу успешно подтверждена';
    const notifMsg = `Вы записаны к доктору ${newApt.doctor_name} на ${newApt.date} в ${newApt.time}.`;
    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        user_id: user?.id || 'usr-bel-001',
        title: notifTitle,
        message: notifMsg,
        type: 'medical',
        action_url: '/health',
        is_read: false,
        created_at: new Date().toISOString()
      },
      ...prev
    ]);
    if (isSupabaseConfigured && supabase && user && !isDemoUser) {
      supabase
        .from('notifications')
        .insert({
          user_id: user.id,
          title: notifTitle,
          message: notifMsg,
          type: 'medical',
          action_url: '/health',
          is_read: false,
        })
        .then(() => {});
    }
  };

  // Helper to load mock data for demo roles
  const loadDemoData = (role: 'user' | 'admin' | 'specialist') => {
    setIsDemoUser(true);
    setChildrenList(INITIAL_CHILDREN);
    setFamilyMembers(INITIAL_FAMILY_MEMBERS);
    setDocuments(MOCK_DOCUMENTS);
    setEvents(MOCK_EVENTS);
    setFavorites(['inst-01', 'inst-05']);
    setCompletedChecklistItems(['ci-01', 'ci-04', 'ci-05']);
    setNotifications(MOCK_NOTIFICATIONS);
    setConversations(MOCK_CONVERSATIONS);
    setMessages(MOCK_MESSAGES);
    loadScopedProgress('demo', 120, 2);

    if (role === 'admin') {
      setUser(DEMO_ADMIN);
    } else if (role === 'specialist') {
      setUser(DEMO_SPECIALIST);
    } else {
      setUser(INITIAL_USER);
    }
  };

  // Helper to fetch real user's private & shared family data from Supabase
  const loadSupabaseUserData = async (userId: string, existingFamilyId?: string | null) => {
    loadScopedProgress(userId, 0, 0);
    setConversations([]);
    setMessages([]);
    if (!supabase) return;
    try {
      // 0. Ensure user has an active family workspace
      let familyId = existingFamilyId || null;
      if (!familyId) {
        const { data: ensuredFamilyId } = await supabase.rpc('ensure_user_family');
        if (ensuredFamilyId) {
          familyId = String(ensuredFamilyId);
        }
      }
      setActiveFamilyId(familyId);

      // 0b. Load profile gamification + onboarding from DB
      const { data: profData } = await supabase
        .from('profiles')
        .select('active_family_id, onboarding_profile, hearts_balance, tree_care_count, hospital_bag_packed')
        .eq('id', userId)
        .single();

      if (profData) {
        if (profData.active_family_id && !familyId) {
          familyId = profData.active_family_id;
          setActiveFamilyId(familyId);
        }
        if (typeof profData.hearts_balance === 'number') setHeartsBalance(profData.hearts_balance);
        if (typeof profData.tree_care_count === 'number') setTreeCareCount(profData.tree_care_count);
        if (typeof profData.hospital_bag_packed === 'boolean') setHospitalBagPacked(profData.hospital_bag_packed);
        if (profData.onboarding_profile && typeof profData.onboarding_profile === 'object') {
          setOnboardingProfile(profData.onboarding_profile as OnboardingProfile);
        }
      }

      // 1. Fetch family children (RLS returns own + shared family children)
      const { data: dbChildren } = await supabase
        .from('children')
        .select('*')
        .order('created_at', { ascending: true });
      setChildrenList(dbChildren || []);

      // 2. Fetch family documents (RLS returns own + shared family documents if permitted)
      const { data: dbDocs } = await supabase
        .from('documents')
        .select('*')
        .order('uploaded_at', { ascending: false });
      setDocuments(dbDocs || []);

      // 3. Fetch family calendar events (RLS returns own + shared family events if permitted)
      const { data: dbEvents } = await supabase
        .from('user_events')
        .select('*')
        .order('event_date', { ascending: true });
      if (dbEvents) {
        setEvents(dbEvents.map((e: any) => ({
          ...e,
          date: e.event_date || e.date
        })));
      } else {
        setEvents([]);
      }

      // 4. Fetch family members
      const { data: dbMembers } = await supabase
        .from('family_members')
        .select('*');
      setFamilyMembers(dbMembers || []);

      // 4b. Fetch family invites / connected partners
      if (familyId) {
        const { data: dbInvites } = await supabase
          .from('family_invites')
          .select('*')
          .eq('family_id', familyId)
          .neq('status', 'revoked')
          .order('created_at', { ascending: false });
        if (dbInvites) {
          setFamilyPartners(
            dbInvites.map((inv: any) => ({
              id: inv.id,
              name: inv.invitee_name,
              relation: inv.relation,
              phone: inv.phone || undefined,
              status: inv.status === 'connected' ? 'connected' : 'invited',
              inviteCode: inv.invite_code,
              permissions: {
                calendar: Boolean(inv.can_calendar),
                tasks: Boolean(inv.can_tasks),
                documents: Boolean(inv.can_documents),
              },
              invitedAt: inv.created_at,
            }))
          );
        }

        // 4c. Fetch shared family tasks
        const { data: dbTasks } = await supabase
          .from('family_tasks')
          .select('*')
          .eq('family_id', familyId)
          .order('created_at', { ascending: false });
        if (dbTasks) {
          setFamilyTasks(
            dbTasks.map((t: any) => ({
              id: t.id,
              title: t.title,
              assignee: t.assignee,
              dueDate: t.due_date || undefined,
              category: t.category,
              completed: Boolean(t.completed),
              createdAt: t.created_at,
            }))
          );
        }
      }

      // 4d. Fetch redeemed rewards
      const { data: dbRewards } = await supabase
        .from('redeemed_rewards')
        .select('*')
        .eq('user_id', userId)
        .order('redeemed_at', { ascending: false });
      if (dbRewards) {
        setRedeemedRewards(
          dbRewards.map((r: any) => ({
            id: r.id,
            rewardId: r.reward_id,
            partnerName: r.partner_name,
            discountLabel: r.discount_label,
            title: r.title,
            costHearts: r.cost_hearts,
            promoCode: r.promo_code,
            redeemedAt: r.redeemed_at,
          }))
        );
      }

      // 5. Fetch user favorites
      const { data: dbFavs } = await supabase
        .from('user_favorites')
        .select('institution_id')
        .eq('user_id', userId);
      setFavorites(dbFavs?.map((f: any) => f.institution_id) || []);

      // 6. Fetch user checklists
      const { data: dbChecklists } = await supabase
        .from('user_checklists')
        .select('completed_items')
        .eq('user_id', userId);
      if (dbChecklists && dbChecklists.length > 0) {
        const allCompleted = dbChecklists.flatMap((c: any) => c.completed_items || []);
        setCompletedChecklistItems(allCompleted);
      } else {
        setCompletedChecklistItems([]);
      }

      // 7. Fetch user notifications
      const { data: dbNotifs } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (dbNotifs && dbNotifs.length > 0) {
        setNotifications(dbNotifs);
      } else {
        setNotifications([{
          id: `notif-welcome-${Date.now()}`,
          user_id: userId,
          title: 'Добро пожаловать в «Родныя»!',
          message: 'Ваш семейный профиль успешно создан. Добавьте информацию о ваших детях и запланируйте важные события.',
          type: 'system',
          is_read: false,
          created_at: new Date().toISOString()
        }]);
      }

      // 8. Fetch doctor appointments (RLS returns own + shared family appointments)
      const { data: dbAppointments } = await supabase
        .from('doctor_appointments')
        .select('*')
        .order('appointment_date', { ascending: true });
      if (dbAppointments && dbAppointments.length > 0) {
        setDoctorAppointments(
          dbAppointments.map((a: any) => ({
            id: a.id,
            specialist_id: a.specialist_id || '',
            doctor_name: a.doctor_name,
            specialty_label: a.specialty_label,
            institution_name: a.institution_name,
            child_name: a.child_name,
            date: a.appointment_date,
            time: a.appointment_time,
            type: a.type,
            notes: a.notes || undefined,
            status: a.status,
          }))
        );
      }

      // 9. Fetch vaccine statuses
      const { data: dbVaccines } = await supabase
        .from('user_vaccines')
        .select('vaccine_id, status');
      if (dbVaccines && dbVaccines.length > 0) {
        const statusMap = new Map(dbVaccines.map((v: any) => [v.vaccine_id, v.status]));
        setVaccines(prev =>
          prev.map(v => (statusMap.has(v.id) ? { ...v, status: statusMap.get(v.id) as any } : v))
        );
      }

      // 10. Fetch moderation requests
      const { data: dbModeration } = await supabase
        .from('moderation_requests')
        .select('*')
        .order('created_at', { ascending: false });
      if (dbModeration && dbModeration.length > 0) {
        setModerationProposals(dbModeration as any);
      }

      // 11. Fetch conversations & messages
      const { data: dbConvs } = await supabase
        .from('conversations')
        .select('*')
        .order('last_message_at', { ascending: false });
      if (dbConvs && dbConvs.length > 0) {
        setConversations(
          dbConvs.map((c: any) => ({
            id: c.id,
            user_id: c.user_id,
            specialist_id: c.specialist_id || 'spec-ai',
            specialist_name: c.subject || 'Специалист «Родныя»',
            specialist_avatar: '/images/rodnya-logo.png',
            specialist_role: 'Консультация',
            last_message: c.last_message || '',
            last_message_at: c.last_message_at || c.created_at,
            unread_count: c.unread_count || 0,
          }))
        );
        const { data: dbMsgs } = await supabase
          .from('messages')
          .select('*')
          .in('conversation_id', dbConvs.map((c: any) => c.id))
          .order('created_at', { ascending: true });
        if (dbMsgs) {
          setMessages(dbMsgs as any);
        }
      }
    } catch (err) {
      console.error('Error fetching user data from Supabase:', err);
    }
  };

  // Supabase Auth Sync
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const savedDemo = localStorage.getItem('rodnya_demo_user');

    if (isSupabaseConfigured && supabase) {
      // Check active Supabase session
      supabase.auth.getSession().then(async ({ data: { session } }) => {
        if (session?.user) {
          setIsDemoUser(false);
          try {
            // Read profile from DB (including dynamic role assigned in Supabase)
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single();

            const currentUser: UserProfile = profile || {
              id: session.user.id,
              email: session.user.email || '',
              full_name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'Пользователь',
              role: (profile?.role as any) || 'user',
              region: profile?.region || 'г. Минск',
              created_at: session.user.created_at || new Date().toISOString()
            };

            setUser(currentUser);
            // Load their real children, docs, events (empty on new register)
            await loadSupabaseUserData(session.user.id);
          } catch {
            const fallbackUser: UserProfile = {
              id: session.user.id,
              email: session.user.email || '',
              full_name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'Пользователь',
              role: 'user',
              region: 'г. Минск',
              created_at: session.user.created_at || new Date().toISOString()
            };
            setUser(fallbackUser);
            await loadSupabaseUserData(session.user.id);
          }
        } else {
          // No active Supabase session: Clean unauthenticated guest by default
          // Clear any legacy demo user from localStorage
          if (savedDemo === 'user') {
            localStorage.removeItem('rodnya_demo_user');
          }
          setUser(null);
          setIsDemoUser(false);
          setChildrenList([]);
          setDocuments([]);
          setEvents([]);
          setNotifications([]);
          setConversations([]);
          setMessages([]);
          loadScopedProgress('guest', 0, 0);
        }
      });

      // Listen for Supabase auth state changes
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          setIsDemoUser(false);
          localStorage.removeItem('rodnya_demo_user');
          try {
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single();

            const currentUser: UserProfile = profile || {
              id: session.user.id,
              email: session.user.email || '',
              full_name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'Пользователь',
              role: (profile?.role as any) || 'user',
              region: profile?.region || 'г. Минск',
              created_at: session.user.created_at || new Date().toISOString()
            };

            setUser(currentUser);
            await loadSupabaseUserData(session.user.id);
          } catch {
            const fallbackUser: UserProfile = {
              id: session.user.id,
              email: session.user.email || '',
              full_name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'Пользователь',
              role: 'user',
              region: 'г. Минск',
              created_at: session.user.created_at || new Date().toISOString()
            };
            setUser(fallbackUser);
            await loadSupabaseUserData(session.user.id);
          }
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setIsDemoUser(false);
          setChildrenList([]);
          setDocuments([]);
          setEvents([]);
          setNotifications([]);
          setConversations([]);
          setMessages([]);
          localStorage.setItem('rodnya_demo_user', 'none');
          loadScopedProgress('guest', 0, 0);
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    } else {
      // Default: clean unauthenticated guest (not logged in)
      if (savedDemo === 'user') {
        localStorage.removeItem('rodnya_demo_user');
      }
      setUser(null);
      setIsDemoUser(false);
      setChildrenList([]);
      setDocuments([]);
      setEvents([]);
      setNotifications([]);
      setConversations([]);
      setMessages([]);
      loadScopedProgress('guest', 0, 0);
    }
  }, []);

  const isMobileLayout = viewMode === 'mobile' ? true : viewMode === 'desktop' ? false : isMobileScreen;

  // Actions
  const startCleanAccount = (userName = 'Новый пользователь', userEmail = 'user@rodnya.by', region = 'г. Минск') => {
    const newUserId = `usr-fresh-${Date.now()}`;
    localStorage.setItem('rodnya_demo_user', 'clean');
    setIsDemoUser(false);
    setUser({
      id: newUserId,
      email: userEmail,
      full_name: userName,
      role: 'user',
      region: region,
      created_at: new Date().toISOString()
    });
    setChildrenList([]);
    setFamilyMembers([]);
    setDocuments([]);
    setEvents([]);
    setFavorites([]);
    setCompletedChecklistItems([]);
    setConversations([]);
    setMessages([]);
    setHeartsBalance(0);
    setTreeCareCount(0);
    setHospitalBagPacked(false);
    setFamilyPartners([]);
    setFamilyTasks([]);
    setRedeemedRewards([]);
    try {
      localStorage.setItem(`rodnya_hearts_v2_${newUserId}`, '0');
      localStorage.setItem(`rodnya_tree_v2_${newUserId}`, '0');
      localStorage.setItem(`rodnya_bag_v2_${newUserId}`, 'false');
      localStorage.setItem(`rodnya_partners_v1_${newUserId}`, '[]');
      localStorage.setItem(`rodnya_tasks_v1_${newUserId}`, '[]');
      localStorage.setItem(`rodnya_rewards_v1_${newUserId}`, '[]');
    } catch {}
    setNotifications([{
      id: `notif-welcome-${Date.now()}`,
      user_id: newUserId,
      title: 'Добро пожаловать в «Родныя»!',
      message: 'Ваш чистый рабочий кабинет создан. Добавьте членов семьи и ваших детей для персонального расчёта пособий и отслеживания детских садов.',
      type: 'system',
      is_read: false,
      created_at: new Date().toISOString()
    }]);
  };

  const switchUserRole = (role: 'user' | 'admin' | 'specialist') => {
    localStorage.setItem('rodnya_demo_user', role);
    loadDemoData(role);
  };

  const logout = async () => {
    localStorage.setItem('rodnya_demo_user', 'none');
    setUser(null);
    setIsDemoUser(false);
    setChildrenList([]);
    setDocuments([]);
    setEvents([]);
    setFamilyMembers([]);
    setFavorites([]);
    setNotifications([]);
    setConversations([]);
    setMessages([]);
    loadScopedProgress('guest', 0, 0);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.error('Error signing out from Supabase:', err);
      }
    }
  };

  const updateUserProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);

    if (isSupabaseConfigured && supabase && !isDemoUser) {
      try {
        await supabase
          .from('profiles')
          .update(updates)
          .eq('id', user.id);
      } catch (e) {
        console.error('Error updating user profile in DB:', e);
      }
    }
  };

  const addChild = async (newChild: Omit<Child, 'id' | 'user_id'>) => {
    if (isSupabaseConfigured && supabase && user && !isDemoUser) {
      try {
        const { data, error } = await supabase
          .from('children')
          .insert({
            user_id: user.id,
            family_id: activeFamilyId || null,
            name: newChild.name,
            birth_date: newChild.birth_date,
            gender: newChild.gender,
            notes: newChild.notes || null,
            photo_url: newChild.photo_url || null,
            height_cm: newChild.height_cm ?? null,
            weight_kg: newChild.weight_kg ?? null,
            blood_type: newChild.blood_type || null,
            allergies: newChild.allergies || null,
            clinic_name: newChild.clinic_name || null,
            pediatrician_name: newChild.pediatrician_name || null,
            kindergarten_name: newChild.kindergarten_name || null,
            kindergarten_queue_number: newChild.kindergarten_queue_number || null,
            hobbies: newChild.hobbies || []
          })
          .select()
          .single();

        if (data && !error) {
          setChildrenList(prev => [...prev, data]);
          return;
        }
      } catch (e) {
        console.error('Error inserting child to DB:', e);
      }
    }

    // Local / demo fallback
    const child: Child = {
      id: `child-${Date.now()}`,
      user_id: user?.id || 'usr-local',
      ...newChild
    };
    setChildrenList(prev => [...prev, child]);
  };

  const deleteChild = async (id: string) => {
    if (isSupabaseConfigured && supabase && user && !isDemoUser) {
      try {
        await supabase
          .from('children')
          .delete()
          .eq('id', id);
      } catch (e) {
        console.error('Error deleting child from DB:', e);
      }
    }
    setChildrenList(prev => prev.filter(c => c.id !== id));
  };

  const toggleFavorite = async (institutionId: string) => {
    const isFav = favorites.includes(institutionId);
    const updated = isFav
      ? favorites.filter((id) => id !== institutionId)
      : [...favorites, institutionId];
    setFavorites(updated);

    if (isSupabaseConfigured && supabase && user && !isDemoUser) {
      try {
        if (isFav) {
          await supabase
            .from('user_favorites')
            .delete()
            .eq('user_id', user.id)
            .eq('institution_id', institutionId);
        } else {
          await supabase
            .from('user_favorites')
            .insert({ user_id: user.id, institution_id: institutionId });
        }
      } catch (e) {
        console.error('Error updating favorite in DB:', e);
      }
    }
  };

  const addInstitutionProposal = (proposal: Omit<ModerationProposal, 'id' | 'user_id' | 'user_name' | 'status' | 'created_at'>) => {
    const tempId = `prop-${Date.now()}`;
    const newProposal: ModerationProposal = {
      id: tempId,
      user_id: user?.id || 'anon',
      user_name: user?.full_name || 'Анонимный родитель',
      status: 'pending',
      created_at: new Date().toISOString(),
      ...proposal
    };
    setModerationProposals(prev => [newProposal, ...prev]);

    if (isSupabaseConfigured && supabase && user && !isDemoUser) {
      supabase
        .from('moderation_requests')
        .insert({
          user_id: user.id,
          user_name: user.full_name || 'Родитель',
          facility_name: proposal.facility_name,
          category: proposal.category,
          address: proposal.address,
          city: proposal.city,
          feature_type: proposal.feature_type,
          description: proposal.description,
          status: 'pending',
        })
        .select('id')
        .single()
        .then(({ data }) => {
          if (data?.id) {
            setModerationProposals(prev => prev.map(p => (p.id === tempId ? { ...p, id: data.id } : p)));
          }
        });
    }
  };

  const approveProposal = (proposalId: string) => {
    setModerationProposals(prev =>
      prev.map(p => p.id === proposalId ? { ...p, status: 'approved' } : p)
    );
    if (isSupabaseConfigured && supabase && user && !isDemoUser && !proposalId.startsWith('prop-')) {
      supabase.from('moderation_requests').update({ status: 'approved' }).eq('id', proposalId).then(() => {});
    }
  };

  const rejectProposal = (proposalId: string) => {
    setModerationProposals(prev =>
      prev.map(p => p.id === proposalId ? { ...p, status: 'rejected' } : p)
    );
    if (isSupabaseConfigured && supabase && user && !isDemoUser && !proposalId.startsWith('prop-')) {
      supabase.from('moderation_requests').update({ status: 'rejected' }).eq('id', proposalId).then(() => {});
    }
  };

  const toggleChecklistItem = (itemId: string) => {
    setCompletedChecklistItems((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const addDocument = async (newDoc: Omit<UserDocument, 'id' | 'user_id' | 'uploaded_at'>) => {
    if (isSupabaseConfigured && supabase && user && !isDemoUser) {
      try {
        const { data, error } = await supabase
          .from('documents')
          .insert({
            user_id: user.id,
            family_id: activeFamilyId || null,
            storage_path: newDoc.storage_path || null,
            title: newDoc.title,
            category: newDoc.category,
            file_name: newDoc.file_name,
            file_size_formatted: newDoc.file_size_formatted || '1.2 МБ',
            file_url: newDoc.file_url || '#',
            status: newDoc.status || 'active',
            expires_at: newDoc.expires_at || null
          })
          .select()
          .single();

        if (data && !error) {
          setDocuments(prev => [data, ...prev]);
          return;
        }
      } catch (e) {
        console.error('Error inserting document to DB:', e);
      }
    }

    const doc: UserDocument = {
      id: `doc-${Date.now()}`,
      user_id: user?.id || 'usr-local',
      uploaded_at: new Date().toISOString(),
      ...newDoc
    };
    setDocuments(prev => [doc, ...prev]);
  };

  const removeDocument = async (id: string) => {
    const target = documents.find(d => d.id === id);
    if (isSupabaseConfigured && supabase && user && !isDemoUser) {
      try {
        if (target?.storage_path) {
          await supabase.storage.from('documents').remove([target.storage_path]);
        }
        await supabase
          .from('documents')
          .delete()
          .eq('id', id);
      } catch (e) {
        console.error('Error removing document from DB:', e);
      }
    }
    setDocuments(prev => prev.filter(d => d.id !== id));
  };

  const addEvent = async (newEvent: Omit<FamilyEvent, 'id' | 'user_id'>) => {
    if (isSupabaseConfigured && supabase && user && !isDemoUser) {
      try {
        const { data, error } = await supabase
          .from('user_events')
          .insert({
            user_id: user.id,
            family_id: activeFamilyId || null,
            title: newEvent.title,
            category: newEvent.category,
            event_date: newEvent.date,
            time: newEvent.time || null,
            child_name: newEvent.child_name || null,
            location: newEvent.location || null,
            notes: newEvent.notes || null,
            is_completed: false
          })
          .select()
          .single();

        if (data && !error) {
          setEvents(prev => [...prev, { ...data, date: data.event_date }]);
          return;
        }
      } catch (e) {
        console.error('Error inserting event to DB:', e);
      }
    }

    const ev: FamilyEvent = {
      id: `ev-${Date.now()}`,
      user_id: user?.id || 'usr-local',
      ...newEvent
    };
    setEvents(prev => [...prev, ev]);
  };

  const toggleEventCompleted = async (id: string) => {
    const current = events.find(e => e.id === id);
    if (!current) return;
    const newStatus = !current.is_completed;

    if (isSupabaseConfigured && supabase && user && !isDemoUser) {
      try {
        await supabase
          .from('user_events')
          .update({ is_completed: newStatus })
          .eq('id', id);
      } catch (e) {
        console.error('Error updating event in DB:', e);
      }
    }

    setEvents(prev =>
      prev.map(e => (e.id === id ? { ...e, is_completed: newStatus } : e))
    );
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, is_read: true } : n)
    );
    if (isSupabaseConfigured && supabase && user && !isDemoUser && !id.startsWith('notif-')) {
      supabase.from('notifications').update({ is_read: true }).eq('id', id).then(() => {});
    }
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    if (isSupabaseConfigured && supabase && user && !isDemoUser) {
      supabase.from('notifications').update({ is_read: true }).eq('user_id', user.id).then(() => {});
    }
  };

  const unreadNotificationsCount = notifications.filter(n => !n.is_read).length;
  const unreadMessagesCount = user
    ? conversations.reduce((acc, c) => acc + c.unread_count, 0)
    : 0;

  const sendMessage = (conversationId: string, content: string) => {
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      conversation_id: conversationId,
      sender_id: user?.id || 'anon',
      sender_name: user?.full_name || 'Я',
      sender_avatar: user?.avatar_url,
      is_from_user: true,
      content,
      created_at: new Date().toISOString()
    };
    setMessages(prev => [...prev, newMsg]);

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(conversationId);
    if (isSupabaseConfigured && supabase && user && !isDemoUser && isUuid) {
      supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          sender_id: user.id,
          sender_name: user.full_name || 'Я',
          is_from_user: true,
          content,
        })
        .then(() => {});
      supabase
        .from('conversations')
        .update({ last_message: content, last_message_at: new Date().toISOString() })
        .eq('id', conversationId)
        .then(() => {});
    }

    setTimeout(() => {
      const replyMsg: ChatMessage = {
        id: `msg-reply-${Date.now()}`,
        conversation_id: conversationId,
        sender_id: 'spec-ai',
        sender_name: 'Помощник «Родныя»',
        is_from_user: false,
        content: `Спасибо за ваш вопрос! Данные зафиксированы. Если вопрос касается государственных пособий (Закон № 7-З), выплата назначается в течение 10 рабочих дней с момента подачи заявления.`,
        created_at: new Date().toISOString()
      };
      setMessages(prev => [...prev, replyMsg]);
    }, 1200);
  };

  const updateBenefitAmount = (benefitId: string, newAmount: number) => {
    setBenefits(prev =>
      prev.map(b => b.id === benefitId ? { ...b, base_amount_byn: newAmount } : b)
    );
  };

  const addHearts = (amount: number) => {
    const scope = getProgressScope();
    setHeartsBalance(prev => {
      const next = Math.max(0, prev + amount);
      try { localStorage.setItem(`rodnya_hearts_v2_${scope}`, String(next)); } catch {}
      if (isSupabaseConfigured && supabase && user && !isDemoUser) {
        supabase.from('profiles').update({ hearts_balance: next }).eq('id', user.id).then(() => {});
      }
      return next;
    });
  };

  const waterFamilyTree = () => {
    const scope = getProgressScope();
    setTreeCareCount(prev => {
      const next = prev + 1;
      try { localStorage.setItem(`rodnya_tree_v2_${scope}`, String(next)); } catch {}
      if (isSupabaseConfigured && supabase && user && !isDemoUser) {
        supabase.from('profiles').update({ tree_care_count: next }).eq('id', user.id).then(() => {});
      }
      return next;
    });
    addHearts(10);
  };

  const markHospitalBagPacked = () => {
    const scope = getProgressScope();
    const firstTime = !hospitalBagPacked;
    setHospitalBagPacked(true);
    try { localStorage.setItem(`rodnya_bag_v2_${scope}`, 'true'); } catch {}
    if (isSupabaseConfigured && supabase && user && !isDemoUser) {
      supabase.from('profiles').update({ hospital_bag_packed: true }).eq('id', user.id).then(() => {});
    }
    addHearts(firstTime ? 20 : 5);
  };

  const inviteFamilyPartner = (
    data: Omit<FamilyPartner, 'id' | 'status' | 'inviteCode' | 'invitedAt'>
  ): FamilyPartner => {
    const scope = getProgressScope();
    const inviteCode = `RODNYA-${Math.floor(1000 + Math.random() * 9000)}`;
    const tempId = `partner-${Date.now()}`;
    const newPartner: FamilyPartner = {
      ...data,
      id: tempId,
      status: 'invited',
      inviteCode,
      invitedAt: new Date().toISOString(),
    };
    setFamilyPartners((prev) => {
      const next = [newPartner, ...prev];
      try {
        localStorage.setItem(`rodnya_partners_v1_${scope}`, JSON.stringify(next));
      } catch {}
      return next;
    });

    if (isSupabaseConfigured && supabase && user && !isDemoUser) {
      (async () => {
        try {
          let famId = activeFamilyId;
          if (!famId) {
            const { data: ensured } = await supabase.rpc('ensure_user_family');
            if (ensured) {
              famId = String(ensured);
              setActiveFamilyId(famId);
            }
          }
          if (!famId) return;
          const { data: inserted } = await supabase
            .from('family_invites')
            .insert({
              family_id: famId,
              invited_by: user.id,
              invite_code: inviteCode,
              invitee_name: data.name,
              relation: data.relation,
              phone: data.phone || null,
              can_calendar: data.permissions.calendar,
              can_tasks: data.permissions.tasks,
              can_documents: data.permissions.documents,
              status: 'invited',
            })
            .select('id')
            .single();
          if (inserted?.id) {
            setFamilyPartners((prev) =>
              prev.map((p) => (p.id === tempId ? { ...p, id: inserted.id } : p))
            );
          }
        } catch (err) {
          console.error('Error saving family invite to DB:', err);
        }
      })();
    }

    return newPartner;
  };

  const joinFamilyByCode = async (
    code: string
  ): Promise<{ ok: boolean; message: string; familyName?: string }> => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      return { ok: false, message: 'Введите код приглашения (например, RODNYA-1234)' };
    }
    if (!isSupabaseConfigured || !supabase || !user || isDemoUser) {
      return {
        ok: false,
        message: 'Для подключения к семейному профилю войдите в реальный аккаунт Supabase',
      };
    }
    try {
      const { data, error } = await supabase.rpc('accept_family_invite', {
        p_invite_code: normalized,
      });
      if (error) {
        return { ok: false, message: error.message };
      }
      if (!data?.ok) {
        return { ok: false, message: data?.message || 'Код приглашения недействителен' };
      }
      const nextFamilyId = data.family_id ? String(data.family_id) : null;
      setActiveFamilyId(nextFamilyId);
      await loadSupabaseUserData(user.id, nextFamilyId);
      return {
        ok: true,
        message: `Вы успешно присоединились к «${data.family_name || 'семейному профилю'}»!`,
        familyName: data.family_name,
      };
    } catch (err: any) {
      return { ok: false, message: err?.message || 'Ошибка подключения к семье' };
    }
  };

  const removeFamilyPartner = (id: string) => {
    const scope = getProgressScope();
    setFamilyPartners((prev) => {
      const next = prev.filter((p) => p.id !== id);
      try {
        localStorage.setItem(`rodnya_partners_v1_${scope}`, JSON.stringify(next));
      } catch {}
      return next;
    });
    if (isSupabaseConfigured && supabase && user && !isDemoUser && !id.startsWith('partner-')) {
      supabase.from('family_invites').delete().eq('id', id).then(() => {});
    }
  };

  const addFamilyTask = (
    task: Omit<FamilyTask, 'id' | 'completed' | 'createdAt'>
  ) => {
    const scope = getProgressScope();
    const tempId = `task-${Date.now()}`;
    const newTask: FamilyTask = {
      ...task,
      id: tempId,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setFamilyTasks((prev) => {
      const next = [newTask, ...prev];
      try {
        localStorage.setItem(`rodnya_tasks_v1_${scope}`, JSON.stringify(next));
      } catch {}
      return next;
    });
    if (isSupabaseConfigured && supabase && user && !isDemoUser) {
      (async () => {
        let famId = activeFamilyId;
        if (!famId) {
          const { data: ensured } = await supabase.rpc('ensure_user_family');
          if (ensured) {
            famId = String(ensured);
            setActiveFamilyId(famId);
          }
        }
        if (!famId) return;
        const { data: inserted } = await supabase
          .from('family_tasks')
          .insert({
            family_id: famId,
            user_id: user.id,
            title: task.title,
            assignee: task.assignee,
            due_date: task.dueDate || null,
            category: task.category,
            completed: false,
          })
          .select('id')
          .single();
        if (inserted?.id) {
          setFamilyTasks((prev) =>
            prev.map((t) => (t.id === tempId ? { ...t, id: inserted.id } : t))
          );
        }
      })();
    }
  };

  const toggleFamilyTask = (id: string) => {
    const target = familyTasks.find((t) => t.id === id);
    if (!target) return;
    const nextCompleted = !target.completed;
    const scope = getProgressScope();

    setFamilyTasks((prev) => {
      const next = prev.map((t) =>
        t.id === id ? { ...t, completed: nextCompleted } : t
      );
      try {
        localStorage.setItem(`rodnya_tasks_v1_${scope}`, JSON.stringify(next));
      } catch {}
      return next;
    });

    if (isSupabaseConfigured && supabase && user && !isDemoUser && !id.startsWith('task-')) {
      supabase.from('family_tasks').update({ completed: nextCompleted }).eq('id', id).then(() => {});
    }

    if (nextCompleted) {
      addHearts(5);
    }
  };

  const deleteFamilyTask = (id: string) => {
    const scope = getProgressScope();
    setFamilyTasks((prev) => {
      const next = prev.filter((t) => t.id !== id);
      try {
        localStorage.setItem(`rodnya_tasks_v1_${scope}`, JSON.stringify(next));
      } catch {}
      return next;
    });
    if (isSupabaseConfigured && supabase && user && !isDemoUser && !id.startsWith('task-')) {
      supabase.from('family_tasks').delete().eq('id', id).then(() => {});
    }
  };

  const redeemPartnerReward = (
    reward: PartnerReward
  ): { ok: boolean; message?: string; redeemed?: RedeemedReward } => {
    if (heartsBalance < reward.costHearts) {
      const missing = reward.costHearts - heartsBalance;
      return {
        ok: false,
        message: `Недостаточно сердечек: нужно ещё ${missing} ❤️`,
      };
    }

    const promoCode = `RODNYA-${reward.codePrefix}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;
    const newRedeemed: RedeemedReward = {
      id: `rew-${Date.now()}`,
      rewardId: reward.id,
      partnerName: reward.partnerName,
      discountLabel: reward.discountLabel,
      title: reward.title,
      costHearts: reward.costHearts,
      promoCode,
      redeemedAt: new Date().toISOString(),
    };

    const scope = getProgressScope();
    addHearts(-reward.costHearts);
    setRedeemedRewards((prev) => {
      const next = [newRedeemed, ...prev];
      try {
        localStorage.setItem(`rodnya_rewards_v1_${scope}`, JSON.stringify(next));
      } catch {}
      return next;
    });

    if (isSupabaseConfigured && supabase && user && !isDemoUser) {
      supabase
        .from('redeemed_rewards')
        .insert({
          user_id: user.id,
          family_id: activeFamilyId || null,
          reward_id: reward.id,
          partner_name: reward.partnerName,
          discount_label: reward.discountLabel,
          title: reward.title,
          cost_hearts: reward.costHearts,
          promo_code: promoCode,
        })
        .then(() => {});
    }

    return { ok: true, redeemed: newRedeemed };
  };

  const saveOnboardingProfile = (data: Omit<OnboardingProfile, 'completedAt'>) => {
    let normalizedData = { ...data };
    if (normalizedData.stage === 'pregnant') {
      const lmp =
        normalizedData.pregnancyLmpDate && /^\d{4}-\d{2}-\d{2}$/.test(normalizedData.pregnancyLmpDate)
          ? normalizedData.pregnancyLmpDate
          : lmpDateFromWeek(normalizedData.pregnancyWeek || 21);
      const status = calculatePregnancyStatus(lmp);
      normalizedData = {
        ...normalizedData,
        pregnancyLmpDate: lmp,
        pregnancyWeek: status.currentWeek,
        pregnancyInputMode: normalizedData.pregnancyInputMode || 'week',
      };
    }

    const fullProfile: OnboardingProfile = {
      ...normalizedData,
      completedAt: new Date().toISOString(),
      skipped: false,
    };

    setOnboardingProfile(fullProfile);
    setIsOnboardingOpen(false);
    try {
      localStorage.setItem('rodnya_onboarding_profile', JSON.stringify(fullProfile));
    } catch {
      // ignore storage errors
    }

    if (user) {
      updateUserProfile({
        region: fullProfile.city,
        ...(fullProfile.district ? { district: fullProfile.district } : {}),
      });
      if (isSupabaseConfigured && supabase && !isDemoUser) {
        supabase
          .from('profiles')
          .update({ onboarding_profile: fullProfile })
          .eq('id', user.id)
          .then(() => {});
      }
    }
  };

  const skipOnboarding = () => {
    const fallbackProfile: OnboardingProfile = {
      stage: 'child_under_3',
      priority: 'benefits',
      city: user?.region || 'г. Гомель',
      district: (!user?.region || user.region.includes('Гомель')) ? 'район Сельмаш' : undefined,
      completedAt: new Date().toISOString(),
      skipped: true,
    };
    setOnboardingProfile(fallbackProfile);
    setIsOnboardingOpen(false);
    try {
      localStorage.setItem('rodnya_onboarding_profile', JSON.stringify(fallbackProfile));
    } catch {
      // ignore storage errors
    }
  };

  const resetOnboarding = () => {
    setIsOnboardingOpen(true);
  };

  const updatePregnancyLmpDate = (lmpDate: string) => {
    if (!lmpDate || !/^\d{4}-\d{2}-\d{2}$/.test(lmpDate) || !onboardingProfile) return;
    const status = calculatePregnancyStatus(lmpDate);
    const updated: OnboardingProfile = {
      ...onboardingProfile,
      pregnancyLmpDate: lmpDate,
      pregnancyWeek: status.currentWeek,
      pregnancyInputMode: 'lmp_date',
    };
    setOnboardingProfile(updated);
    try {
      localStorage.setItem('rodnya_onboarding_profile', JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }
  };

  return (
    <AppContext.Provider
      value={{
        viewMode,
        setViewMode,
        isMobileLayout,
        isSupabaseConnected: isSupabaseConfigured,
        user,
        isDemoUser,
        setUser,
        updateUserProfile,
        switchUserRole,
        logout,
        childrenList,
        addChild,
        deleteChild,
        familyMembers,
        institutions,
        favorites,
        toggleFavorite,
        addInstitutionProposal,
        moderationProposals,
        approveProposal,
        rejectProposal,
        completedChecklistItems,
        toggleChecklistItem,
        documents,
        addDocument,
        removeDocument,
        events,
        addEvent,
        toggleEventCompleted,
        notifications,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        unreadNotificationsCount,
        conversations,
        messages,
        unreadMessagesCount,
        sendMessage,
        benefits,
        updateBenefitAmount,
        vaccines,
        toggleVaccineStatus,
        kindergartenApplications,
        doctorAppointments,
        addDoctorAppointment,
        isDownloadModalOpen,
        setIsDownloadModalOpen,
        canInstallPWA,
        triggerPWAInstall,
        startCleanAccount,
        heartsBalance,
        treeCareCount,
        hospitalBagPacked,
        addHearts,
        waterFamilyTree,
        markHospitalBagPacked,
        activeFamilyId,
        familyPartners,
        inviteFamilyPartner,
        joinFamilyByCode,
        removeFamilyPartner,
        familyTasks,
        addFamilyTask,
        toggleFamilyTask,
        deleteFamilyTask,
        redeemedRewards,
        redeemPartnerReward,
        onboardingProfile,
        isOnboardingLoaded,
        isOnboardingOpen,
        setIsOnboardingOpen,
        saveOnboardingProfile,
        skipOnboarding,
        resetOnboarding,
        updatePregnancyLmpDate
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
