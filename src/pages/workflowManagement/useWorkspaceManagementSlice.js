import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    projectName: '',
    shortName: ''
}

export const workspaceManagementSlice = createSlice({
    name: 'workspaceProjectName',
    initialState,
    reducers: {
        setProjectName: (state, action) => {
            state.projectName = action.payload.project_name;
            state.shortName = action.payload.short_name;
        }
    }
});

export const { setProjectName } = workspaceManagementSlice.actions;

export default workspaceManagementSlice.reducer;