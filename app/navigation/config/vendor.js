import VendorDashboard from '@/screens/VendorDashboard';
import VendorMaterials from '@/screens/VendorModules/Materials';
import VendorTransactions from '@/screens/VendorModules/Transactions';
import Profile from '@/screens/Profile';
import { tabBarIcon, BottomTabNavigatorMazi } from '@/navigation/components';
import React from 'react';

export const VendorTabScreens = {
  VendorHome: {
    component: VendorDashboard,
    options: {
      title: 'Dashboard',
      tabBarIcon: ({ color }) => tabBarIcon({ color, name: 'home' }),
    },
  },
  VendorMaterials: {
    component: VendorMaterials,
    options: {
      title: 'Materials',
      tabBarIcon: ({ color }) => tabBarIcon({ color, name: 'dolly' }),
    },
  },
  VendorTransactions: {
    component: VendorTransactions,
    options: {
      title: 'Finance',
      tabBarIcon: ({ color }) => tabBarIcon({ color, name: 'exchange-alt' }),
    },
  },
};

const VendorMenu = () => <BottomTabNavigatorMazi tabScreens={VendorTabScreens} />;

export default {
  VendorMenu: {
    component: VendorMenu,
    options: {
      title: 'Home',
    },
  },
  VendorHome: {
    component: VendorDashboard,
    options: { title: 'Dashboard' }
  },
  VendorMaterials: {
    component: VendorMaterials,
    options: { title: 'Materials' }
  },
  VendorTransactions: {
    component: VendorTransactions,
    options: { title: 'Finance' }
  }
};
