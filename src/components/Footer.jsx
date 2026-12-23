
import React from 'react'
import { Link,} from "react-router-dom";

export default function Footer() {
  return (
    <section>
            <ul>
              <li>
                <Link
                  to={"/about"}
                >
                  About
                </Link>
              </li>
              
            </ul>

    </section>
  );
}

