import {createSlice} from "@reduxjs/toolkit";

const uiSlice = createSlice({
   name:"ui",
   initialState:{
      sidebarOpen: true,
      activeFilter: "all",
      searchQuery: "",
      isNewGroupModalOpen: false
   },
   reducers:{
      
   }

})