import { createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
   name:"auth",
   initialState:{
     user:null,
     isAuthenticated:false,
     token:null,
     loading:false,
     error:null
   },
   reducers:{
      setUser:(state,action) => {
         state.user = action.payload;
         state.isAuthenticated = true;
      },
      logout:(state,action) => {
         state.user = null;
         state.isAuthenticated = false;
         state.token = nul;
      }
   }

})