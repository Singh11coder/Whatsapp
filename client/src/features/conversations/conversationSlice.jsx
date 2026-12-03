import {createSlice} from "@reduxjs/toolkit";

const conversationSlice = createSlice({
   name:"conversation",
   initialState:{
     conversations: [],
     activeConversationId: null,
     loading: false,
     error: null
   },
   reducers:{
      
   }
})

