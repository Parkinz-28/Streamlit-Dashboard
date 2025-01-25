import { createSlice } from '@reduxjs/toolkit';
import { ROLE_ACCESS_APPLICATION, PROJECT, ROLE_ACCESS_STUDY } from "@core/constants";

const initialState = {
    application: [],
    projects: [],
    studies: [],
    isViewerRole: false,
    isBannerDetail: {},
    siteTitle: `${import.meta.env.REACT_APP_NAME} ${import.meta.env.REACT_APP_ENV_NAME}`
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
        setViewerRole: (state, action) => {
            state.isViewerRole = action.payload
        },
        setBannerDetails: (state,action) => {
            state.isBannerDetail = action.payload
        },
        setSiteTitle: (state, action) => {
          state.siteTitle = action.payload;
        }
    },
});

export const { setViewerRole, setPrivileges, setLogOutState, setBannerDetails, setSiteTitle } = appSlice.actions;

export default appSlice.reducer;