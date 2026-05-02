'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'

const CATEGORIES = [
  { value: 'Gaming', icon: '🎮', label: 'Gaming' },
  { value: 'Утас', icon: '📱', label: 'Утас' },
  { value: 'Хувцас', icon: '👕', label: 'Хувцас' },
  { value: 'Дугуй', icon: '🚗', label: 'Дугуй' },
  { value: 'Электроник', icon: '💻', label: 'Электроник' },
  { value: 'Гэр ахуй', icon: '🏠', label: 'Гэр ахуй' },
  { value: 'Спорт', icon: '⚽', label: 'Спорт' },
  { value: 'Бусад', icon: '📦', label: 'Бусад' },
]

const CITIES = [
  'Улаанбаатар',
  'Дархан',
  'Эрдэнэт',
  'Говьсүмбэр',
  'Сэлэнгэ',
  'Орхон',
  'Баян-Өлгий',
  'Ховд',
  'Завхан',
  'Увс',
  'Бусад',
]

interface FormState {
  category: string
  title: string
  price: string
  description: string
  city: string
  facebookUrl: string
  instagramUrl: string
  images: string[]
  imagePreviews: string[]
}

export default function NewListingPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [isDragging, setIsDragging] = useState(false)

  const [form, setForm] = useState<FormState>({
    category: '',
    title: '',
    price: '',
    description: '',
    city: '',
    facebookUrl: '',
    instagramUrl: '',
    images: [],
    imagePreviews: [],
  })

  const handleFiles = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return
    const filesToProcess = Array.from(files).slice(0, 5)
    const results: string[] = []
    let done = 0

    filesToProcess.forEach((file) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        results.push(result)
        done++
        if (done === filesToProcess.length) {
          setForm((prev) => ({
            ...prev,
            images: [...prev.images, ...results].slice(0, 5),
            imagePreviews: [...prev.imagePreviews, ...results].slice(0, 5),
          }))
        }
      }
      reader.readAsDataURL(file)
    })
  }, [])

  const removeImage = (index: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
      imagePreviews: prev.imagePreviews.filter((_, i) => i !== index),
    }))
  }

  const handleSubmit = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: form.category,
          title: form.title,
          price: Number(form.price),
          description: form.description,
          city: form.city,
          facebookUrl: form.facebookUrl || undefined,
          instagramUrl: form.instagramUrl || undefined,
          images: form.images,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Алдаа гарлаа')
      router.push(`/listings/${data.id}`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Алдаа гарлаа')
    } finally {
      setLoading(false)
    }
  }

  const canGoNext1 = form.category && form.title.trim() && form.price && Number(form.price) > 0
  const canSubmit = form.city && !loading

  const STEP_LABELS = ['Үндсэн мэдээлэл', 'Зураг & Тайлбар', 'Холбоо барих']

  return (
    <div className="min-h-screen bg-[#F6F6F7]">
      {/* Header */}
      <header className="bg-white border-b border-[#E1E3E5] sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => (step > 1 ? setStep((s) => s - 1) : router.back())}
            className="text-[#637381] hover:text-[#212B36] text-sm font-medium transition-colors"
          >
            ← Буцах
          </button>
          <div className="flex-1">
            <h1 className="font-semibold text-[#212B36] text-sm">Зар оруулах</h1>
            <p className="text-xs text-[#637381]">
              {step}/3 — {STEP_LABELS[step - 1]}
            </p>
          </div>
        </div>
        {/* Progress bar */}
        <div className="h-1 bg-[#E1E3E5]">
          <div
            className="h-full bg-[#5C6AC4] transition-all duration-500"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Step circles */}
        <div className="flex items-center mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`flex items-center ${s < 3 ? 'flex-1' : ''}`}>
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-colors ${
                  s < step
                    ? 'bg-[#5C6AC4] border-[#5C6AC4] text-white'
                    : s === step
                    ? 'bg-white border-[#5C6AC4] text-[#5C6AC4]'
                    : 'bg-white border-[#E1E3E5] text-[#C9CCCF]'
                }`}
              >
                {s < step ? '✓' : s}
              </div>
              {s < 3 && (
                <div
                  className={`flex-1 h-0.5 mx-1 transition-colors ${
                    s < step ? 'bg-[#5C6AC4]' : 'bg-[#E1E3E5]'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* ── STEP 1 ── */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-semibold text-[#212B36] mb-3">Категори сонгох</h2>
              <div className="grid grid-cols-4 gap-3">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.value}
                    onClick={() => setForm((prev) => ({ ...prev, category: cat.value }))}
                    className={`flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all ${
                      form.category === cat.value
                        ? 'border-[#5C6AC4] bg-[#5C6AC4]/5'
                        : 'border-[#E1E3E5] bg-white hover:border-[#5C6AC4]/50'
                    }`}
                  >
                    <span className="text-2xl">{cat.icon}</span>
                    <span className="text-xs font-medium text-[#212B36] text-center leading-tight">
                      {cat.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#212B36] mb-1.5">
                Гарчиг <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Жишээ: iPhone 14 Pro Max 256GB"
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                maxLength={80}
                className="w-full px-4 py-3 rounded-xl border border-[#E1E3E5] focus:outline-none focus:border-[#5C6AC4] text-[#212B36] bg-white placeholder-[#8C9196] text-sm"
              />
              <p className="text-xs text-[#8C9196] mt-1 text-right">{form.title.length}/80</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#212B36] mb-1.5">
                Үнэ (₮) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  placeholder="0"
                  min={0}
                  value={form.price}
                  onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-[#E1E3E5] focus:outline-none focus:border-[#5C6AC4] text-[#212B36] bg-white text-sm pr-8"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#637381] font-medium">
                  ₮
                </span>
              </div>
              {form.price && Number(form.price) > 0 && (
                <p className="text-xs text-[#008060] mt-1 font-medium">
                  {Number(form.price).toLocaleString()}₮
                </p>
              )}
            </div>

            <button
              disabled={!canGoNext1}
              onClick={() => setStep(2)}
              className="w-full py-3.5 bg-[#5C6AC4] text-white rounded-xl font-semibold hover:bg-[#4959BD] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Дараах →
            </button>
          </div>
        )}

        {/* ── STEP 2 ── */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-semibold text-[#212B36] mb-3">Зураг оруулах</h2>
              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setIsDragging(false)
                  handleFiles(e.dataTransfer.files)
                }}
                className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors ${
                  isDragging
                    ? 'border-[#5C6AC4] bg-[#5C6AC4]/5'
                    : 'border-[#E1E3E5] bg-white hover:border-[#5C6AC4]/40'
                }`}
              >
                <div className="text-5xl mb-3">📸</div>
                <p className="text-[#212B36] font-medium mb-1 text-sm">
                  Зурагнуудаа чирж тавих буюу
                </p>
                <label className="cursor-pointer text-[#5C6AC4] font-semibold text-sm hover:underline">
                  файл сонгох
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFiles(e.target.files)}
                    disabled={form.images.length >= 5}
                  />
                </label>
                <p className="text-xs text-[#8C9196] mt-2">
                  Дээд тал 5 зураг · JPG, PNG · 5MB хүртэл
                </p>
              </div>

              {form.imagePreviews.length > 0 && (
                <div className="grid grid-cols-5 gap-2 mt-3">
                  {form.imagePreviews.map((src, i) => (
                    <div key={i} className="relative aspect-square">
                      <img
                        src={src}
                        alt=""
                        className="w-full h-full object-cover rounded-xl border border-[#E1E3E5]"
                      />
                      <button
                        onClick={() => removeImage(i)}
                        className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center shadow-sm hover:bg-red-600 transition-colors"
                      >
                        ×
                      </button>
                      {i === 0 && (
                        <span className="absolute bottom-1 left-1 text-[10px] bg-black/60 text-white px-1 rounded">
                          Гол
                        </span>
                      )}
                    </div>
                  ))}
                  {form.imagePreviews.length < 5 && (
                    <label className="aspect-square border-2 border-dashed border-[#E1E3E5] rounded-xl flex items-center justify-center cursor-pointer hover:border-[#5C6AC4]/50 transition-colors">
                      <span className="text-2xl text-[#C9CCCF]">+</span>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleFiles(e.target.files)}
                      />
                    </label>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#212B36] mb-1.5">Тайлбар</label>
              <textarea
                placeholder="Барааны тухай дэлгэрэнгүй мэдээлэл, байдал, хэмжээ г.м..."
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                rows={4}
                maxLength={500}
                className="w-full px-4 py-3 rounded-xl border border-[#E1E3E5] focus:outline-none focus:border-[#5C6AC4] text-[#212B36] bg-white resize-none text-sm placeholder-[#8C9196]"
              />
              <p className="text-xs text-[#8C9196] mt-1 text-right">{form.description.length}/500</p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-3.5 border border-[#E1E3E5] text-[#637381] rounded-xl font-semibold hover:border-[#5C6AC4] hover:text-[#5C6AC4] transition-colors"
              >
                ← Буцах
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex-1 py-3.5 bg-[#5C6AC4] text-white rounded-xl font-semibold hover:bg-[#4959BD] transition-colors"
              >
                Дараах →
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 3 ── */}
        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-base font-semibold text-[#212B36]">Холбоо барих мэдээлэл</h2>

            <div>
              <label className="block text-sm font-medium text-[#212B36] mb-1.5">
                Хот / Аймаг <span className="text-red-500">*</span>
              </label>
              <select
                value={form.city}
                onChange={(e) => setForm((prev) => ({ ...prev, city: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl border border-[#E1E3E5] focus:outline-none focus:border-[#5C6AC4] text-[#212B36] bg-white text-sm"
              >
                <option value="">Хот / аймаг сонгох...</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#212B36] mb-1.5">
                Facebook профайл URL
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1877F2] text-lg">
                  f
                </span>
                <input
                  type="url"
                  placeholder="https://facebook.com/yourprofile"
                  value={form.facebookUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, facebookUrl: e.target.value }))}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#E1E3E5] focus:outline-none focus:border-[#5C6AC4] text-[#212B36] bg-white text-sm placeholder-[#8C9196]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#212B36] mb-1.5">
                Instagram профайл URL
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg">📷</span>
                <input
                  type="url"
                  placeholder="https://instagram.com/yourprofile"
                  value={form.instagramUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, instagramUrl: e.target.value }))}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#E1E3E5] focus:outline-none focus:border-[#5C6AC4] text-[#212B36] bg-white text-sm placeholder-[#8C9196]"
                />
              </div>
            </div>

            {/* Summary card */}
            <div className="bg-[#F6F6F7] rounded-2xl p-4 text-sm space-y-1.5">
              <p className="font-semibold text-[#212B36] mb-2">Зарын хураангуй</p>
              <div className="flex justify-between">
                <span className="text-[#637381]">Ангилал</span>
                <span className="font-medium text-[#212B36]">{form.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#637381]">Гарчиг</span>
                <span className="font-medium text-[#212B36] truncate ml-4 max-w-[200px]">{form.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#637381]">Үнэ</span>
                <span className="font-bold text-[#212B36]">{Number(form.price).toLocaleString()}₮</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#637381]">Зурагны тоо</span>
                <span className="font-medium text-[#212B36]">{form.images.length}</span>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                ⚠ {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setStep(2)}
                className="flex-1 py-3.5 border border-[#E1E3E5] text-[#637381] rounded-xl font-semibold hover:border-[#5C6AC4] hover:text-[#5C6AC4] transition-colors"
              >
                ← Буцах
              </button>
              <button
                disabled={!canSubmit}
                onClick={handleSubmit}
                className="flex-1 py-3.5 bg-[#008060] text-white rounded-xl font-semibold hover:bg-[#006e52] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Хадгалж байна...
                  </span>
                ) : (
                  '✓ Зар оруулах'
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
