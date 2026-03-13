import React from 'react'
import OCRUploader from './components/ocrUploads'
import AutoFillForm from './components/AutoFill/CUmarksheet'
import CBSEAutoFillForm from './components/AutoFill/CBSEXmarksheet'

const App = () => {
  return (
    <div>
       {/* <OCRUploader /> */}
       {/* <AutoFillForm /> */}
       <CBSEAutoFillForm />
    </div>
  )
}

export default App
