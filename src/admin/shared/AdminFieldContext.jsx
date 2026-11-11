import { createContext, useContext } from 'react';

export const AdminFieldContext = createContext({
  activeLang: 'az',
  showAllLangs: false,
  langs: [],
  showToast: () => {}
});

export function useAdminField() {
  return useContext(AdminFieldContext);
}

