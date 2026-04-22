import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { url } from "../components/common/api";
import { message } from "antd";
import axios from "axios";
import { columnsRender, Expand, getUser, userLogin } from "./authfunctions/userLogin";

const userToken = localStorage.getItem("userToken")
  ? localStorage.getItem("userToken", "role")
  : null;

const initialState = {
  loading: true,
  columns: [],
  user: JSON.parse(localStorage.getItem("user")),
  userToken: localStorage.getItem("userToken"),
  isAuthenticated: false,
  subscriptionData: JSON.parse(localStorage.getItem("subscriptionData")),
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    logout: (state, action) => {
      localStorage.removeItem("userToken");
      localStorage.removeItem("user");
      localStorage.removeItem("subscriptionData");
      return {
        ...state,
        userToken: "",
        user: "",
        columns: [],

        loading: false,
        isAuthenticated: false,
        subscriptionData: null,
      };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(userLogin.pending, (state, action) => {
        state.loading = true;
      })
      .addCase(userLogin.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.userToken = payload.accessToken;
        state.user = payload.user;
        state.subscriptionData = {
          subscriptions: payload.subscriptions,
          subscriptionStatus: payload.subscriptionStatus,
        };
      })
      .addCase(userLogin.rejected, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.userToken = null;
        state.user = null;
        state.subscriptionData = null;
      })

      //   get user
      .addCase(getUser.pending, (state) => {
        state.loading = true;
      })

      .addCase(getUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.data?.user;
        state.subscriptionData = {
          subscriptions: action.payload.data?.subscriptions,
          subscriptionStatus: action.payload.data?.subscriptionStatus,
        };
      })
      .addCase(columnsRender.fulfilled, (state, action) => {
        state.columns = action.payload;

        // state.user = action.payload;
      })
      .addCase(getUser.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.userToken = null;
        state.user = null;
        state.subscriptionData = null;
      });
  },
});

export const { logout } = userSlice.actions;

// export default userSlice.reducer;
export default userSlice.reducer;
