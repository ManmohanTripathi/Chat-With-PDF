'use client'

import * as React from 'react'
import { Upload } from 'lucide-react'

interface Props {
  setCollection: React.Dispatch<React.SetStateAction<string>>
}



const FileUploadComponent: React.FC<Props> = ({ setCollection })=>{
    
    const [docs, setDocs] = React.useState<any[]>([])
const loadDocs = async () => {
  const res = await fetch('http://localhost:8000/documents')
  const data = await res.json()
  setDocs(data)
}
React.useEffect(() => {
    loadDocs()
  }, [])
    const HandleFileUploadButtonClick = ()=>{
        const el = document.createElement('input');
        el.setAttribute('type' , 'file');
        el.setAttribute('accept', 'application/pdf')
        el.addEventListener('change', async (ev) => {
            if(el.files && el.files.length >0){
                const file = el.files.item(0)
                if(file){
                    const formData = new FormData();
                    formData.append('pdf',file);
                    const res = await fetch('http://localhost:8000/upload/pdf',{
                        method: 'POST',
                        body: formData
                    });
                    const data = await res.json()
                    setCollection(data.collectionName);
                    loadDocs()
                    console.log('File Uploaded');
                }
            }
        });
        el.click();
    };
    return (
    <div className="bg-slate-900 text-white p-4 rounded-lg border-2 border-white w-full">

      {/* Upload Button */}
      <div
        onClick={HandleFileUploadButtonClick}
        className="flex flex-col items-center cursor-pointer mb-4"
      >
        <h3 className="mb-2">Upload PDF File</h3>
        <Upload />
      </div>

      {/* ✅ List of previous PDFs */}
      <div className="space-y-2">
        <h4 className="text-sm text-gray-400">Your PDFs</h4>

        {docs.map((doc, i) => (
          <div
            key={i}
            onClick={() => setCollection(doc.collectionName)}
            className="p-2 bg-slate-800 rounded cursor-pointer hover:bg-slate-700 text-sm"
          >
            {doc.fileName.replace(/_/g, ' ')}
          </div>
        ))}
      </div>

    </div>
  )
}
export default FileUploadComponent