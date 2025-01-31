import { createSlice } from "@reduxjs/toolkit";
 
const initialState = {
    appHighestRole: null,
    appRole: null,
    projectRole: null,
    projectId: null,
    controlPermissions: {
    },
    project: {},
    initiateUIPermissions:false,
    isAppRoleChanged:false,
    isProjectRoleChanged:false,

};
const updateHighestRole = (appRole)=>{
    const roles = appRole?.split(',') || [];
    if(roles.length > 0){ return roles[0]; }
    return null;
}
const updateRoleChanges=(state,newPayload)=>{
    const { app_role, project_role, projectId } = newPayload;
    const appRoleChanged = app_role !== undefined && state.appRole !== null && app_role !== state.appRole;
    if(appRoleChanged){
        state.isAppRoleChanged = appRoleChanged;
        state.appRole = null;
        state.projectRole = null;
    }
    else { 
        if(project_role !== undefined && state.projectId !== null && state.projectId === projectId && state.projectRole){
            state.isProjectRoleChanged = project_role !== state.projectRole;
        }
    }
}
export const permissionsSlice = createSlice({
    name: "permissionsStore",
    initialState,
    reducers: {
        loadPermissions: (state, action) => {
            updateRoleChanges(state,action.payload);
            const { app_role, permissions_jsonb, project_role, projectId } = action.payload;
            state.controlPermissions = permissions_jsonb;
            state.appRole = app_role;
            state.appHighestRole = updateHighestRole(app_role);
            state.projectRole = project_role;
            state.projectId = projectId;
        },
        resetAppRoleFlag: (state) => {
            state.isAppRoleChanged = false;
            state.projectRole = null;
        },
        resetProjectRoleFlag: (state) => {
            state.isProjectRoleChanged = false;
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
    resetAppRoleFlag,
    resetProjectRoleFlag,
    loadProjectPermissions,
    getPermissions,
    resetReloadPermissions
} = permissionsSlice.actions;

export default permissionsSlice.reducer;
