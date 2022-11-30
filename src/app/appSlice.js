import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    application: [],
    projects: [],
    studies: [],
  }

  export const appSlice = createSlice({
    name: 'appPrivileges',
    initialState,
    reducers: {
        setPrivileges: (state, action) => {
            console.log("payload", action.payload);
            action?.payload?.get_my_privileges.map((privilege) => {
                if (privilege.privilege_scope === "APPLICATION") {
                    state.application.push(privilege);
                } else if (privilege.privilege_scope === "PROJECT") {
                    state.projects.push(privilege);
                } else if (privilege.privilege_scope === "STUDY") {
                    state.studies.push(privilege)
                }
            });
        // state.roles = action.payload
      }
    },
  });
  
export const { setPrivileges } = appSlice.actions;
  
export default appSlice.reducer;