import { createSlice } from "@reduxjs/toolkit";

const messageSlice = createSlice({
    name:"message",
    initialState:{
       messagesByConversation: {},
       loading: false,
       sending: false,
       error: null
    },
    reducers:{
      
    }
})