import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    appRole: null,
    projectRole: null,
    controlPermissions: {
    },
    project: {},
    initiateUIPermissions:false,
};

export const permissionsSlice = createSlice({
    name: "permissionsStore",
    initialState,
    reducers: {
        loadPermissions: (state, action) => {
            const { app_role, permissions_jsonb, project_role } = action.payload;
            state.controlPermissions = permissions_jsonb;
            state.appRole = app_role;
            state.projectRole = project_role;
        },
        loadProjectPermissions: (state, action) => {
            state.project = action.payload
        },
        getPermissions: (state)=>{
            state.initiateUIPermissions=true;
        },
        resetReloadPermissions: (state)=>{
            state.initiateUIPermissions=false;
        }
    },
});

export const {
    loadPermissions,
    loadProjectPermissions,
    getPermissions,
    resetReloadPermissions
} = permissionsSlice.actions;

export default permissionsSlice.reducer;
