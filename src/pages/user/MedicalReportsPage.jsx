import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useDropzone } from 'react-dropzone'
import { getReports, uploadReport, deleteReport } from '../../api/user.api'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import ConfirmDialog from '../../components/shared/ConfirmDialog.jsx'
import EmptyState from '../../components/shared/EmptyState.jsx'
import { RiFileList3Line, RiUploadLine, RiDeleteBinLine, RiExternalLinkLine } from 'react-icons/ri'
import { useState } from 'react'
import toast from 'react-hot-toast'

const MedicalReportsPage = () => {
  const [deleteId, setDeleteId] = useState(null)
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({ queryKey: ['reports'], queryFn: getReports })
  const reports = data?.data || []

  const uploadMut = useMutation({
    mutationFn: (file) => { const fd = new FormData(); fd.append('report', file); return uploadReport(fd) },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['reports'] }); toast.success('Report uploaded') },
    onError: () => toast.error('Upload failed'),
  })

  const deleteMut = useMutation({
    mutationFn: deleteReport,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['reports'] }); toast.success('Report deleted') },
    onError: () => toast.error('Delete failed'),
  })

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'application/pdf': [], 'image/*': [] },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
    onDrop: ([file]) => file && uploadMut.mutate(file),
    onDropRejected: () => toast.error('File too large or unsupported format (max 10MB, PDF/image)'),
  })

  if (isLoading) return <LoadingSpinner fullPage />

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-slate-800">Medical Reports</h1>

      {/* Upload zone */}
      <div {...getRootProps()} className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${isDragActive ? 'border-primary bg-red-50' : 'border-slate-200 hover:border-primary hover:bg-slate-50'}`}>
        <input {...getInputProps()} />
        <RiUploadLine size={32} className={`mx-auto mb-3 ${isDragActive ? 'text-primary' : 'text-slate-300'}`} />
        <p className="font-semibold text-slate-600 text-sm">
          {uploadMut.isPending ? 'Uploading...' : isDragActive ? 'Drop file here' : 'Drop PDF or image here, or click to browse'}
        </p>
        <p className="text-xs text-slate-400 mt-1">Max 10MB · PDF, PNG, JPG</p>
      </div>

      {/* Reports list */}
      {reports.length === 0
        ? <EmptyState icon={RiFileList3Line} title="No reports yet" message="Upload your first medical report above." />
        : (
          <div className="space-y-3">
            {reports.map(r => (
              <div key={r._id} className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <RiFileList3Line size={18} className="text-slate-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800 text-sm">{r.originalName || r.reportType || 'Medical Report'}</p>
                    <p className="text-xs text-slate-400">{new Date(r.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {r.fileUrl && (
                    <a href={r.fileUrl} target="_blank" rel="noreferrer"
                      className="p-2 rounded-lg hover:bg-slate-50 text-slate-400 hover:text-[#0060a8] transition">
                      <RiExternalLinkLine size={16} />
                    </a>
                  )}
                  <button onClick={() => setDeleteId(r._id)}
                    className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition">
                    <RiDeleteBinLine size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      }

      <ConfirmDialog
        open={!!deleteId}
        message="Delete this report? This cannot be undone."
        onConfirm={() => { deleteMut.mutate(deleteId); setDeleteId(null) }}
        onCancel={() => setDeleteId(null)}
        confirmLabel="Delete"
      />
    </div>
  )
}

export default MedicalReportsPage
