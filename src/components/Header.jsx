import React from 'react'
import { NavLink } from "react-router-dom";

export default function Header() {
  return (

        <nav>
          <ul>
            <li>
              <NavLink
                to="/"
                className={({ isActive }) =>
                  `text-sm font-semibold ${
                    isActive ? "text-orange-500" : "text-gray-800"
                  } hover:text-gray-900`
                }
              >
                Home
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/about"
                className={({ isActive }) =>
                  `text-sm font-semibold ${
                    isActive ? "text-orange-500" : "text-gray-800"
                  } hover:text-gray-900`
                }
              >
                About
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/user"
                className={({ isActive }) =>
                  `text-sm font-semibold ${
                    isActive ? "text-orange-500" : "text-gray-800"
                  } hover:text-gray-900`
                }
              >
                User
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/examen"
                className={({ isActive }) =>
                  `text-sm font-semibold ${
                    isActive ? "text-orange-500" : "text-gray-800"
                  } hover:text-gray-900`
                }
              >
                Examen
              </NavLink>
            </li>
          </ul>
        </nav>
  );
}
