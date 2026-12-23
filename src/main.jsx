import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { ThemeProvider } from "@material-tailwind/react";
import React from "react";
import NavbarDefault from "@/components/Navbar.jsx"

createRoot(document.getElementById("root")).render(
	<React.StrictMode>
	    <ThemeProvider>
	      <App />
	    </ThemeProvider>
	</React.StrictMode>
);

// import React from "react";
// import ReactDOM from "react-dom/client";
// import App from "./App";
// import "./index.css";
 

 
// const root = ReactDOM.createRoot(document.getElementById("root"));
 
// root.render(
//   <React.StrictMode>
//     <ThemeProvider>
//       <App />
//     </ThemeProvider>
//   </React.StrictMode>
// );