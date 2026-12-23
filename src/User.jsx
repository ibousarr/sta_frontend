import React from 'react'
import { useParams } from "react-router-dom";
export default function User() {
    const {id, postid} = useParams();
  return (
    <div>User: {id}, Post: {postid}
    </div>
  )
}