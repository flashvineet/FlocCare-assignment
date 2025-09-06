import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
//import './App.css'
import BlogPost from './BlogPost'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <BlogPost />
    </>
  )
}

export default App
