import EAddress from '@/screens/EAddress';
import EBank from '@/screens/EBank';
import EBankDetail from '@/screens/EBankDetail';
import ECategory from '@/screens/ECategory';
import EConfirmed from '@/screens/EConfirmed';
import EFeedback from '@/screens/EFeedback';
import EFilter from '@/screens/EFilter';
import EFollowers from '@/screens/EFollowers';
import EMessages from '@/screens/EMessages';
import EMyOrder from '@/screens/EMyOrder';
import ENotification from '@/screens/ENotification';
import EPayment from '@/screens/EPayment';
import EProductDetail from '@/screens/EProductDetail';
import EProductPageNotFound from '@/screens/EProductPageNotFound';
import EProductStoreProfile from '@/screens/EProductStoreProfile';
import EReviews from '@/screens/EReviews';
import ESearchHistory from '@/screens/ESearchHistory';
import EShipping from '@/screens/EShipping';
import ETrackOrder from '@/screens/ETrackOrder';
import EWishlist from '@/screens/EWishlist';
/* Bottom E-Commerce Screen */
import ECart from '@/screens/ECart';
import AdminDashboard from '@/screens/AdminDashboard';
import AdminCRM from '@/screens/AdminModules/CRM';
import AdminProjects from '@/screens/AdminModules/Projects';
import AdminProjectDetails from '@/screens/AdminModules/Projects/ProjectDetails';
import AdminReports from '@/screens/AdminModules/Reports';
import AdminSettings from '@/screens/AdminModules/Settings';
import CreateProject from '@/screens/AdminModules/Projects/CreateProject';
import LeadDetails from '@/screens/AdminModules/CRM/LeadDetails';
import Referrals from '@/screens/AdminModules/CRM/Referrals';
import AdminParties from '@/screens/AdminModules/Parties';
import AdminApprovals from '@/screens/AdminModules/Approvals';
import AdminMaterial from '@/screens/AdminModules/Material';
import AdminToDo from '@/screens/AdminModules/ToDo';
import AdminExpenses from '@/screens/AdminModules/Expenses';
import AdminFinance from '@/screens/AdminModules/Finance';
import PartyFinance from '@/screens/AdminModules/Finance/PartyFinance';
import PartyFinanceDetails from '@/screens/AdminModules/Finance/PartyFinanceDetails';
import AdminDeleteRequests from '@/screens/AdminModules/DeleteRequests';
import AdminLibrary from '@/screens/AdminModules/Library';
import LibraryEntry from '@/screens/AdminModules/Library/LibraryEntry';
import PartyEntry from '@/screens/AdminModules/Library/PartyEntry';
import PartyDetails from '@/screens/AdminModules/Library/PartyDetails';

import AdminPlaceholder from '@/screens/AdminModules/Placeholder';
import RolesAndAccess from '@/screens/RolesAndAccess';
import EProduct from '@/screens/EProduct';

import EPost from '@/screens/EPost';
import Profile from '@/screens/Profile';
import { tabBarIcon, tabBarIconHaveNoty, BottomTabNavigatorMazi } from '@/navigation/components';
import SupportScreen from '../../screens/ESupport';
import EMore from '../../screens/EMore';
import ProjectDetails from '../../screens/EProject';
import component from './component';
import EstimationInputScreen from '../../screens/ECost';
import PackageComparisonScreen from '../../screens/ECost/EPackage';
import BlogsScreen from '../../screens/EBlogs/main';
import SingleBlogScreen from '../../screens/EBlogs';
import FAQPage from '../../screens/EFaq';
import MaterialEstimator from '../../screens/EMaterial';
import EstimationResults from '../../screens/EMatrialResults';
import PaymentScreen from '../../screens/EPayments';
import DesignsGallery from '../../screens/EDesigns';
import ElevationsGallery from '../../screens/EElevationGallery';
import ReferralProgram from '../../screens/EReferal';
import ReferralList from '../../screens/EReferalList';
import UserProjectDetails from '../../screens/EUserProjects';

// Temporary components for new tabs (replace with actual components later)
// const SupportScreen = () => <Profile />; // Temporary - replace with actual Support component
// const PaymentsScreen = () => <Profile />; // Temporary - replace with actual Payments component
const MoreScreen = () => <Profile />; // Temporary - replace with actual More component

export const ECommerceTabScreens = {
  EHome: {
    id: 'dashboard',
    component: AdminDashboard,
    options: {
      title: 'Dashboard',
      tabBarIcon: ({ color }) => tabBarIcon({ color, name: 'home' }),
    },
  },
  CRM: {
    id: 'crm',
    component: AdminCRM,
    options: {
      title: 'CRM',
      tabBarIcon: ({ color }) => tabBarIcon({ color, name: 'chart-bar' }),
    },
  },
  Projects: {
    id: 'projects',
    component: AdminProjects,
    options: {
      title: 'Projects',
      tabBarIcon: ({ color }) => tabBarIcon({ color, name: 'project-diagram' }),
    },
  },
  Parties: {
    id: 'party_finance',
    component: PartyFinance,
    options: {
      title: 'Parties',
      tabBarIcon: ({ color }) => tabBarIcon({ color, name: 'users' }),
    },
  },
};

import { useSelector } from 'react-redux';

const ECommerceMenu = () => {
  const { user } = useSelector((state) => state.auth);
  const { permissions } = useSelector((state) => state.role);

  const userRolePermissions = user ? permissions[user?.role_id] : null;

  const filteredTabScreens = Object.keys(ECommerceTabScreens).reduce((acc, key) => {
    const item = ECommerceTabScreens[key];

    // 1. Super Admin (ID 10) sees everything
    if (user?.role_id == 10) {
      acc[key] = item;
      return acc;
    }

    // 2. Filter based on permissions
    if (userRolePermissions && userRolePermissions.module_permissions) {
      const normalizedId = item.id.toLowerCase();
      let checkId = normalizedId;

      // Mapping for specific keys from API
      if (checkId === 'crm') checkId = 'crm';
      if (checkId === 'delete_requests') checkId = 'deletion_requests';
      if (checkId === 'party_finance') checkId = 'party';

      // Check if module view permission is true
      if (userRolePermissions.module_permissions[checkId]?.view === true) {
        acc[key] = item;
      }
    } else {
      // Default: show item
      acc[key] = item;
    }

    return acc;
  }, {});

  // Fallback: If no screens are permitted, always show EHome to prevent crash
  if (Object.keys(filteredTabScreens).length === 0) {
    filteredTabScreens.EHome = ECommerceTabScreens.EHome;
  }

  return <BottomTabNavigatorMazi tabScreens={filteredTabScreens} />;
};

export default {
  ECommerceMenu: {
    component: ECommerceMenu,
    options: {
      title: 'Home',
    },
  },
  PackageComparisonScreen: {
    component: PackageComparisonScreen,
    options: {
      title: 'PackageComparisonScreen'
    }
  },
  EstimationInputScreen: {
    component: EstimationInputScreen,
    options: {
      title: 'EstimationInputScreen'
    }
  },
  BlogsScreen: {
    component: BlogsScreen,
    options: {
      title: 'BlogsScreen'
    }
  },
  MaterialEstimator: {
    component: MaterialEstimator,
    options: {
      title: 'MaterialEstimator'
    }
  },
  SingleBlogScreen: {
    component: SingleBlogScreen,
    title: 'SingleBlogScreen'
  },
  FAQPage: {
    component: FAQPage,
    options: {
      title: 'FAQPage'
    }
  },
  EstimationResults: {
    component: EstimationResults,
    title: 'EstimationResults'
  },
  PaymentScreen: {
    component: PaymentScreen,
    title: 'PaymentScreen',
  },
  DesignsGallery: {
    component: DesignsGallery,
    options: {
      title: 'DesignsGallery'
    }
  },
  ElevationsGallery: {
    component: ElevationsGallery,
    options: {
      title: 'ElevationsGallery'
    }
  },
  ReferralProgram: {
    component: ReferralProgram,
    options: {
      title: 'ReferralProgram'
    }
  },
  ReferralList: {
    component: ReferralList,
    options: {
      title: 'ReferralList'
    }
  },
  UserProjectDetails: {
    component: UserProjectDetails,
    options: {
      title: 'UserProjectDetails'
    }
  },
  Profile: {
    component: Profile,
    options: {
      title: 'Profile',
    }

  },
  AdminApprovals: {
    component: AdminApprovals,
    options: {
      title: 'Approvals',
    },
  },
  AdminMaterial: {
    component: AdminMaterial,
    options: {
      title: 'Material',
    },
  },
  AdminToDo: {
    component: AdminToDo,
    options: {
      title: 'ToDo',
    },
  },
  AdminProjectDetails: {
    component: AdminProjectDetails,
    options: {
      title: 'Project Overview',
      headerShown: false,
    },
  },

  CreateProject: {
    component: CreateProject,
    options: {
      title: 'Create Project',
    },
  },
  LeadDetails: {
    component: LeadDetails,
    options: {
      title: 'Lead Details',
    },
  },
  Referrals: {
    component: Referrals,
    options: {
      title: 'Referrals',
    },
  },
  AdminRoles: { component: RolesAndAccess, options: { title: 'Roles & Access' } },
  AdminTasks: { component: AdminPlaceholder, options: { title: 'Tasks' } },
  AdminCalendar: { component: AdminPlaceholder, options: { title: 'Calendar' } },
  AdminDeleteRequests: {
    component: AdminDeleteRequests,
    options: {
      title: 'Delete Requests',
    },
  },

  AdminBlogs: { component: AdminPlaceholder, options: { title: 'Blogs' } },
  AdminAppSettings: { component: AdminPlaceholder, options: { title: 'Settings' } },
  AdminFinance: {
    component: AdminFinance,
    options: {
      title: 'Finance',
    },
  },
  AdminPartyFinance: {
    component: PartyFinance,
    options: {
      title: 'Party Finance',
    },
  },
  PartyFinanceDetails: {
    component: PartyFinanceDetails,
    options: {
      title: 'Finance Details',
    },
  },
  AdminExpenses: {
    component: AdminExpenses,
    options: {
      title: 'Expenses',
    },
  },
  AdminReports: {
    component: AdminReports,
    options: {
      title: 'Reports',
    },
  },
  AdminPayroll: { component: AdminPlaceholder, options: { title: 'Payroll & People' } },
  AdminSettings: {
    component: AdminSettings,
    options: {
      title: 'Company Settings',
    },
  },
  AdminAssets: { component: AdminPlaceholder, options: { title: 'My Assets' } },
  AdminLibrary: {
    component: AdminLibrary,
    options: {
      title: 'Master Library',
    },
  },
  LibraryEntry: { component: LibraryEntry, options: { title: 'Edit Entry' } },
  PartyEntry: { component: PartyEntry, options: { title: 'Edit Party' } },
  PartyDetails: { component: PartyDetails, options: { title: 'Party Details' } },

  AdminBusinessCard: { component: AdminPlaceholder, options: { title: 'Business Card' } },
  AdminBackups: { component: AdminPlaceholder, options: { title: 'Backups' } },
  AdminSupport: { component: AdminPlaceholder, options: { title: 'Support' } },
  AdminFeedback: { component: AdminPlaceholder, options: { title: 'Feedback' } },
  EAddress: {
    component: EAddress,
    options: {
      title: 'address',
    },
  },
  EBank: {
    component: EBank,
    options: {
      title: 'payment',
    },
  },
  EBankDetail: {
    component: EBankDetail,
    options: {
      title: 'payment_card',
    },
  },
  ECategory: {
    component: ECategory,
    options: {
      title: 'categories',
    },
  },
  EConfirmed: {
    component: EConfirmed,
    options: {
      title: 'completed',
    },
  },
  EFeedback: {
    component: EFeedback,
    options: {
      title: 'feedback',
    },
  },
  EFilter: {
    component: EFilter,
    options: {
      title: 'filtering',
    },
  },
  EFollowers: {
    component: EFollowers,
    options: {
      title: 'followers',
    },
  },
  EMessages: {
    component: EMessages,
    options: {
      title: 'message',
    },
  },
  EMyOrder: {
    component: EMyOrder,
    options: {
      title: 'order_history',
    },
  },
  ENotification: {
    component: ENotification,
    options: {
      title: 'notification',
    },
  },
  ProjectDetails: {
    component: ProjectDetails,
    options: {
      title: 'projectDetails'
    }
  },
  EPayment: {
    component: EPayment,
    options: {
      title: 'choose_payment_card',
    },
  },
  EProductDetail: {
    component: EProductDetail,
    options: {
      title: 'product_detail',
    },
  },
  EProductPageNotFound: {
    component: EProductPageNotFound,
    options: {
      title: 'product_not_found',
    },
  },
  EProductStoreProfile: {
    component: EProductStoreProfile,
    options: {
      title: 'store',
    },
  },
  EReviews: {
    component: EReviews,
    options: {
      title: 'customer_review',
    },
  },
  ESearchHistory: {
    component: ESearchHistory,
    options: {
      title: 'search',
    },
  },
  EShipping: {
    component: EShipping,
    options: {
      title: 'shipping',
    },
  },
  ETrackOrder: {
    component: ETrackOrder,
    options: {
      title: 'track_order',
    },
  },
  EWishlist: {
    component: EWishlist,
    options: {
      title: 'wishlist',
    },
  },
};
