import { configureStore, createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:8000/api" });

// ---------- HCPs ----------
export const fetchHcps = createAsyncThunk("hcps/fetch", async () => (await api.get("/hcps")).data);
const hcps = createSlice({
  name: "hcps",
  initialState: { list: [], selectedId: null },
  reducers: { selectHcp: (s, a) => { s.selectedId = a.payload; } },
  extraReducers: (b) => b.addCase(fetchHcps.fulfilled, (s, a) => {
    s.list = a.payload;
    if (!s.selectedId && a.payload[0]) s.selectedId = a.payload[0].id;
  }),
});
export const { selectHcp } = hcps.actions;

// ---------- Interactions ----------
export const fetchInteractions = createAsyncThunk("int/fetch", async (hcpId) =>
  (await api.get(`/hcps/${hcpId}/interactions`)).data);
export const createInteraction = createAsyncThunk("int/create", async (payload) =>
  (await api.post("/interactions", payload)).data);
const interactions = createSlice({
  name: "interactions",
  initialState: { list: [] },
  reducers: {},
  extraReducers: (b) => b
    .addCase(fetchInteractions.fulfilled, (s, a) => { s.list = a.payload; })
    .addCase(createInteraction.fulfilled, (s, a) => { s.list.unshift(a.payload); }),
});

// ---------- Form (shared with chat) ----------
const emptyForm = {
  hcp_name: "", date: "", sentiment: "",
  notes: "", products: "", follow_up: "",
};
const form = createSlice({
  name: "form",
  initialState: emptyForm,
  reducers: {
    fillForm: (s, a) => {
      const p = a.payload || {};
      Object.keys(emptyForm).forEach((k) => {
        if (p[k] !== undefined && p[k] !== null) {
          s[k] = Array.isArray(p[k]) ? p[k].join(", ") : String(p[k]);
        }
      });
    },
    updateField: (s, a) => {
      const { field, value } = a.payload;
      if (field in s) s[field] = Array.isArray(value) ? value.join(", ") : String(value);
    },
    resetForm: () => ({ ...emptyForm }),
  },
});
export const { fillForm, updateField, resetForm } = form.actions;

// ---------- Chat ----------
export const sendChat = createAsyncThunk("chat/send", async ({ message }, { getState, dispatch }) => {
  const prev = getState().chat.messages.map(({ role, content }) => ({ role, content }));
  const messages = [...prev, { role: "user", content: message }];
  const { data } = await api.post("/chat", { messages });

  // Apply tool calls to the form
  for (const tc of data.tool_calls || []) {
    if (tc.name === "log_interaction") dispatch(fillForm(tc.args));
    else if (tc.name === "edit_interaction") dispatch(updateField(tc.args));
    else if (tc.name === "clear_form") dispatch(resetForm());
  }
  return { userMsg: message, reply: data.reply, tools: data.tool_calls || [] };
});

const chat = createSlice({
  name: "chat",
  initialState: { messages: [], status: "idle" },
  reducers: { clearChat: (s) => { s.messages = []; } },
  extraReducers: (b) => b
    .addCase(sendChat.pending, (s, a) => {
      s.status = "loading";
      s.messages.push({ role: "user", content: a.meta.arg.message });
    })
    .addCase(sendChat.fulfilled, (s, a) => {
      s.status = "idle";
      s.messages.push({ role: "assistant", content: a.payload.reply, tools: a.payload.tools });
    })
    .addCase(sendChat.rejected, (s) => { s.status = "idle"; }),
});
export const { clearChat } = chat.actions;

export const store = configureStore({
  reducer: {
    hcps: hcps.reducer,
    interactions: interactions.reducer,
    form: form.reducer,
    chat: chat.reducer,
  },
});
