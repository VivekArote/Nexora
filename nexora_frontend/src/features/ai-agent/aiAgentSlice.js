import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { url } from "../../components/common/api";

// Send a chat message to the RAG chatbot
export const sendMessageToAgent = createAsyncThunk(
  "aiAgent/sendMessageToAgent",
  async ({ userInput, files }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("userToken");
      const headers = {
        Authorization: token ? `Bearer ${token}` : undefined,
      };

      // If files are attached, ingest them first
      if (files && files.length > 0) {
        for (const file of files) {
          const formData = new FormData();
          formData.append("file", file);
          await axios.post(`${url}/chatbot/ingest`, formData, {
            headers: { ...headers, "Content-Type": "multipart/form-data" },
          });
        }
      }

      // Send the chat query
      const response = await axios.post(
        `${url}/chatbot/chat`,
        { query: userInput },
        { headers: { ...headers, "Content-Type": "application/json" } }
      );

      return response.data?.data || response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Failed to send message"
      );
    }
  }
);

const aiAgentSlice = createSlice({
  name: "aiAgent",
  initialState: {
    messages: [],
    isLoading: false,
    error: null,
  },
  reducers: {
    clearChat(state) {
      state.messages = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendMessageToAgent.pending, (state, action) => {
        state.isLoading = true;
        state.error = null;
        // Optimistically add the user message
        if (action.meta?.arg?.userInput) {
          state.messages.push({
            role: "user",
            content: action.meta.arg.userInput,
            timestamp: new Date().toISOString(),
          });
        }
      })
      .addCase(sendMessageToAgent.fulfilled, (state, action) => {
        state.isLoading = false;
        const answer = action.payload?.answer || "No response received.";
        state.messages.push({
          role: "assistant",
          content: answer,
          timestamp: new Date().toISOString(),
        });
      })
      .addCase(sendMessageToAgent.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Failed to send message";
        state.messages.push({
          role: "assistant",
          content: `Error: ${action.payload || "Something went wrong. Please try again."}`,
          isError: true,
          timestamp: new Date().toISOString(),
        });
      });
  },
});

export const { clearChat } = aiAgentSlice.actions;
export default aiAgentSlice.reducer;
