import { createSlice } from "@reduxjs/toolkit";

const uiSlice = createSlice({
  name: "ui",
  initialState: { curtainClosed: false },
  reducers: {
    closeCurtain: (state) => {
      state.curtainClosed = true;
    },
    openCurtain: (state) => {
      state.curtainClosed = false;
    },
  },
});

export const uiActions = uiSlice.actions;
export default uiSlice.reducer;
