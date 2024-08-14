import { createSlice } from '@reduxjs/toolkit';
import { ROLE_ACCESS_APPLICATION, PROJECT, ROLE_ACCESS_STUDY } from "@core/constants";

const initialState = {
    application: [],
    projects: [],
    studies: [],
    isLoggingOut: false,
    isViewerRole: false,
    isBannerDetail: {},
}

export const appSlice = createSlice({
    name: 'appPrivileges',
    initialState,
    reducers: {
        setPrivileges: (state, action) => {
            state.application = [];
            state.projects = [];
            state.studies = [];
            action?.payload?.get_my_privileges.map((privilege) => {
                if (privilege.privilege_scope === ROLE_ACCESS_APPLICATION.toUpperCase()) {
                    state.application.push(privilege);
                } else if (privilege.privilege_scope === PROJECT.toUpperCase()) {
                    state.projects.push(privilege);
                } else if (privilege.privilege_scope === ROLE_ACCESS_STUDY.toUpperCase()) {
                    state.studies.push(privilege)
                }
            });
        },
        setLogOutState: (state, action) => {
            state.isLoggingOut = action.payload
        },
        setViewerRole: (state, action) => {
            state.isViewerRole = action.payload
        },
        setBannerDetails: (state,action) => {
            state.isBannerDetail = action.payload
        }
    },
});

export const { setViewerRole, setPrivileges, setLogOutState, setBannerDetails } = appSlice.actions;

export default appSlice.reducer;