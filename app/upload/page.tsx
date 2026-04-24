'use client';

import { useState, useCallback, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useDropzone } from 'react-dropzone';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth-context';
import type { MemberName, MemoryTag } from '@/lib/types';
import type { InsideJoke } from '@/lib/types';
import { Upload, Image as ImageIcon, Video, FileText, CheckCircle, X } from 'lucide-react';
import Lightbox from '@/components/memory/Lightbox';
import { mutate } from 'swr';

const MEMBERS: MemberName[] = ['Garv', 'Ayush', 'Parv', 'Aadhar', 'Sparsh'];
const TAGS: MemoryTag[] = [
  'birthday', 'college', 'gym', 'hangout', 'festival',
  'old days', 'roast', 'brotherhood', 'random chaos', 'travel', 'late night', 'food',
];
const YEARS = Array.from({ length: 6 }, (_, i) => 2021 + i);

export default function UploadPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FAF7F2', color: '#6B4C3B' }}>Loading...</div>}>
      <UploadPageContent />
    </Suspense>
  );
}

function UploadPageContent() {
  const searchParams = useSearchParams();
  const editId = searchParams.get('edit');
  const jokeId = searchParams.get('joke');
  const { memberName } = useAuth();

  // Skip the lock step entirely — start at form
  const [step, setStep] = useState<'form' | 'success'>('form');
  const [uploadType, setUploadType] = useState<'media' | 'text' | 'joke'>('media');
  const [selectedTags, setSelectedTags] = useState<MemoryTag[]>([]);
  const [uploaderName, setUploaderName] = useState<MemberName>(memberName ?? 'Garv');
  const [formData, setFormData] = useState({
    title: '',
    caption: '',
    storyText: '',
    year: new Date().getFullYear(),
    eventName: '',
    location: '',
    memoryAbout: '',
    jokeCategory: 'roast' as InsideJoke['category'],
    jokeContent: '',
    involvedMembers: '' as string,
  });
  const [droppedFiles, setDroppedFiles] = useState<{ file: File | null; url: string }[]>([]);
  const [lightboxPreviewIndex, setLightboxPreviewIndex] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loadingMemory, setLoadingMemory] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Sync uploader name from auth
  useEffect(() => {
    if (memberName) setUploaderName(memberName);
  }, [memberName]);

  // Fetch memory if in edit mode
  useEffect(() => {
    if (editId) {
      const fetchMemory = async () => {
        setLoadingMemory(true);
        try {
          const { data, error } = await supabase
            .from('memories')
            .select('*')
            .eq('id', editId)
            .single();

          if (error) throw error;
          if (data) {
            setUploadType(data.media_type === 'text' ? 'text' : 'media');
            setFormData({
              title: data.title,
              caption: data.caption,
              storyText: data.story_text || '',
              year: data.year,
              eventName: data.event_name || '',
              location: data.location || '',
              memoryAbout: data.memory_about?.[0] || '',
              jokeCategory: 'roast',
              jokeContent: '',
              involvedMembers: '',
            });
            setUploaderName(data.uploader_name as MemberName);
            setSelectedTags(data.tags || []);

            const existingMedia = data.media_items || [];
            if (existingMedia.length > 0) {
              setDroppedFiles(existingMedia.map((m: any) => ({ file: null, url: m.url })));
            } else if (data.media_url && data.media_type !== 'text') {
              setDroppedFiles([{ file: null, url: data.media_url }]);
            }
          }
        } catch (err: any) {
          setSubmitError('Error loading memory: ' + err.message);
        } finally {
          setLoadingMemory(false);
        }
      };
      fetchMemory();
    } else if (jokeId && jokeId !== 'new') {
      const fetchJoke = async () => {
        setLoadingMemory(true);
        try {
          const { data, error } = await supabase
            .from('inside_jokes')
            .select('*')
            .eq('id', jokeId)
            .single();

          if (error) throw error;
          if (data) {
            setUploadType('joke');
            setFormData({
              title: data.title,
              caption: data.description,
              involvedMembers: (data.involved_members || []).join(', '),
              jokeCategory: data.category,
              jokeContent: data.content,
              storyText: '',
              year: new Date(data.created_at).getFullYear(),
              eventName: '',
              location: '',
              memoryAbout: '',
            });
            setUploaderName(data.uploaded_by as MemberName);
          }
        } catch (err: any) {
          setSubmitError('Error loading joke: ' + err.message);
        } finally {
          setLoadingMemory(false);
        }
      };
      fetchJoke();
    } else if (jokeId === 'new') {
      setUploadType('joke');
    }
  }, [editId, jokeId]);

  const onDrop = useCallback((accepted: File[]) => {
    const newFiles = accepted.map(file => ({
      file,
      url: URL.createObjectURL(file),
    }));
    setDroppedFiles(prev => [...prev, ...newFiles]);
  }, []);

  const removeFile = (index: number) => {
    setDroppedFiles(prev => {
      const newFiles = [...prev];
      if (newFiles[index].file) URL.revokeObjectURL(newFiles[index].url);
      newFiles.splice(index, 1);
      return newFiles;
    });
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': [],
      'video/*': [],
    },
    disabled: uploadType === 'text',
  });

  const toggleTag = (tag: MemoryTag) => {
    setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');

    try {
      let mediaItemsArr: { url: string; type: string }[] = [];

      if (uploadType !== 'text' && uploadType !== 'joke') {
        const uploadPromises = droppedFiles.map(async (fileObj) => {
          if (fileObj.file) {
            const fileExt = fileObj.file.name.split('.').pop();
            const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;

            const { error: uploadError } = await supabase.storage
              .from('memories')
              .upload(fileName, fileObj.file, { cacheControl: '3600', upsert: false });

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
              .from('memories')
              .getPublicUrl(fileName);

            const type = fileObj.file.type.startsWith('video') ? 'video' : 'photo';
            return { url: publicUrl, type };
          } else {
            const isVideo = fileObj.url.match(/\.(mp4|mov|webm|quicktime)/i) || fileObj.url.includes('video');
            return { url: fileObj.url, type: isVideo ? 'video' : 'photo' };
          }
        });

        mediaItemsArr = await Promise.all(uploadPromises);
      }

      // Determine the correct media_type for the DB
      let dbMediaType: string;
      if (uploadType === 'text') {
        dbMediaType = 'text';
      } else if (mediaItemsArr.length === 0) {
        dbMediaType = 'text';
      } else if (mediaItemsArr.length > 1) {
        dbMediaType = 'gallery';
      } else {
        dbMediaType = mediaItemsArr[0].type; // 'photo' or 'video'
      }

      let dbError;

      if (uploadType === 'joke') {
        const jokePayload = {
          title: formData.title,
          description: formData.caption,
          category: formData.jokeCategory,
          content: formData.jokeContent,
          involved_members: formData.involvedMembers.split(',').map(m => m.trim()).filter(Boolean),
          uploaded_by: uploaderName,
          reactions: [],
        };

        if (jokeId && jokeId !== 'new') {
          const { error } = await supabase.from('inside_jokes').update(jokePayload).eq('id', jokeId);
          dbError = error;
        } else {
          const { error } = await supabase.from('inside_jokes').insert([jokePayload]);
          dbError = error;
        }

        mutate('inside_jokes');
      } else {
        const memoryPayload = {
          title: formData.title || 'Untitled Memory',
          caption: formData.caption || '—',
          story_text: formData.storyText || null,
          media_type: dbMediaType,
          media_url: mediaItemsArr.length > 0 ? mediaItemsArr[0].url : null,
          media_items: mediaItemsArr,
          year: formData.year,
          event_name: formData.eventName || null,
          location: formData.location || null,
          uploader_name: uploaderName,
          memory_about: formData.memoryAbout ? [formData.memoryAbout] : [],
          tags: selectedTags,
          featured: false,
          reactions: [],
        };

        if (editId) {
          const { error } = await supabase.from('memories').update(memoryPayload).eq('id', editId);
          dbError = error;
        } else {
          const { error } = await supabase.from('memories').insert([memoryPayload]);
          dbError = error;
        }

        mutate('memories');
      }

      if (dbError) throw dbError;

      setStep('success');
    } catch (err: any) {
      setSubmitError(`Error saving: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px 16px',
    borderRadius: '12px',
    border: '1px solid #E8DCCF',
    background: '#FFF8EE',
    color: '#3D2B1F',
    fontSize: '0.95rem',
    fontFamily: "'Lato', sans-serif",
    outline: 'none',
    transition: 'border-color 0.2s ease',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    marginBottom: '6px',
    fontSize: '0.8rem',
    fontWeight: 700,
    color: '#A8843F',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    fontFamily: "'Lato', sans-serif",
  };

  if (loadingMemory) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FAF7F2' }}>
        <Navbar />
        <p className="font-hand" style={{ fontSize: '1.5rem', color: '#C9A96E' }}>Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#FAF7F2' }}>
      <Navbar />

      <main style={{ flex: 1, paddingTop: '88px' }}>
        <section style={{ padding: '56px 24px 24px', textAlign: 'center', background: 'linear-gradient(to bottom, #F0E9DC, #FAF7F2)' }}>
          <p className="font-hand" style={{ color: '#C9A96E', fontSize: '1.1rem', marginBottom: '8px' }}>
            add to the museum
          </p>
          <h1 className="font-display" style={{ fontSize: 'clamp(2rem, 5vw, 3.2rem)', fontWeight: 800, color: '#2C1A0E', marginBottom: '12px' }}>
            {editId ? 'Edit Memory' : 'Upload a Memory'}
          </h1>
          {memberName && (
            <p style={{ color: '#6B4C3B', maxWidth: '480px', margin: '0 auto', fontFamily: "'Lato', sans-serif", fontSize: '0.95rem' }}>
              Uploading as <strong style={{ color: '#A8843F' }}>{memberName}</strong>
            </p>
          )}
        </section>

        <div style={{ maxWidth: '680px', margin: '0 auto', padding: '32px 24px 80px' }}>

          {/* ─── FORM STEP ─── */}
          {step === 'form' && (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

              {/* Memory type selector */}
              <div className="memory-card" style={{ padding: '24px' }}>
                <label style={labelStyle}>Memory Type</label>
                <div style={{ display: 'flex', gap: '12px' }}>
                  {[
                    { type: 'media' as const, icon: <ImageIcon size={20} />, label: 'Photos & Videos' },
                    { type: 'joke' as const, icon: <span style={{ fontSize: '1.2rem' }}>🔥</span>, label: 'Inside Joke' },
                    { type: 'text' as const, icon: <FileText size={20} />, label: 'Written Story' },
                  ].map((opt) => (
                    <button
                      key={opt.type}
                      type="button"
                      onClick={() => { setUploadType(opt.type); setDroppedFiles([]); }}
                      style={{
                        flex: 1,
                        padding: '12px',
                        borderRadius: '12px',
                        border: `2px solid ${uploadType === opt.type ? '#C9A96E' : '#E8DCCF'}`,
                        background: uploadType === opt.type ? 'rgba(201,169,110,0.15)' : '#FFF8EE',
                        color: uploadType === opt.type ? '#A8843F' : '#6B4C3B',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '0.8rem',
                        fontWeight: uploadType === opt.type ? 700 : 400,
                        fontFamily: "'Lato', sans-serif",
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {opt.icon}
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* File upload dropzone */}
              {uploadType === 'media' && (
                <div className="memory-card" style={{ padding: '24px' }}>
                  <label style={labelStyle}>Upload Media</label>

                  {droppedFiles.length > 0 && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '12px', marginBottom: '16px' }}>
                      {droppedFiles.map((fileObj, index) => (
                        <div key={index} style={{ position: 'relative', aspectRatio: '1', borderRadius: '8px', overflow: 'hidden' }}>
                          {fileObj.file?.type.startsWith('video') || fileObj.url.match(/\.(mp4|mov|webm)/i) ? (
                            <video
                              src={fileObj.url}
                              style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'zoom-in' }}
                              onClick={() => setLightboxPreviewIndex(index)}
                            />
                          ) : (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={fileObj.url}
                              alt="preview"
                              style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'zoom-in' }}
                              onClick={() => setLightboxPreviewIndex(index)}
                            />
                          )}
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); removeFile(index); }}
                            style={{
                              position: 'absolute', top: '4px', right: '4px', background: 'rgba(0,0,0,0.6)',
                              border: 'none', borderRadius: '50%', color: 'white', width: '20px', height: '20px',
                              display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 2,
                            }}
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div
                    {...getRootProps()}
                    style={{
                      border: `2px dashed ${isDragActive ? '#C9A96E' : '#E8DCCF'}`,
                      borderRadius: '16px',
                      padding: '32px 24px',
                      textAlign: 'center',
                      background: isDragActive ? 'rgba(201,169,110,0.08)' : '#F5EFE4',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <input {...getInputProps()} />
                    <Upload size={32} style={{ color: '#C9A96E', margin: '0 auto 12px', display: 'block' }} />
                    <p style={{ color: '#6B4C3B', fontWeight: 600, marginBottom: '4px', fontFamily: "'Lato', sans-serif" }}>
                      {isDragActive ? 'Drop files here!' : 'Drag & drop or click to add files'}
                    </p>
                    <p style={{ fontSize: '0.8rem', color: '#8B6E5A', fontFamily: "'Lato', sans-serif" }}>
                      JPG, PNG, WEBP, MP4, MOV supported
                    </p>
                  </div>
                </div>
              )}

              {/* Story text for text-type */}
              {uploadType === 'text' && (
                <div className="memory-card" style={{ padding: '24px' }}>
                  <label style={labelStyle}>Your Story</label>
                  <textarea
                    value={formData.storyText}
                    onChange={(e) => setFormData({ ...formData, storyText: e.target.value })}
                    placeholder="Tell the story in as much detail as you want..."
                    rows={8}
                    style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.7 }}
                  />
                </div>
              )}

              {/* Joke fields */}
              {uploadType === 'joke' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <div className="memory-card" style={{ padding: '24px' }}>
                    <label style={labelStyle}>Joke Category</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {(['roast', 'chat', 'meme', 'dialogue', 'moment'] as const).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setFormData({ ...formData, jokeCategory: c })}
                          style={{
                            padding: '6px 14px',
                            borderRadius: '999px',
                            border: `1px solid ${formData.jokeCategory === c ? '#C9A96E' : 'rgba(201,169,110,0.3)'}`,
                            background: formData.jokeCategory === c ? 'rgba(201,169,110,0.2)' : 'rgba(201,169,110,0.06)',
                            color: formData.jokeCategory === c ? '#A8843F' : '#8B6E5A',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            fontFamily: "'Lato', sans-serif",
                            fontWeight: formData.jokeCategory === c ? 700 : 400,
                          }}
                        >
                          {c.charAt(0).toUpperCase() + c.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="memory-card" style={{ padding: '24px' }}>
                    <label style={labelStyle}>The Joke / Dialogue</label>
                    <textarea
                      value={formData.jokeContent}
                      onChange={(e) => setFormData({ ...formData, jokeContent: e.target.value })}
                      placeholder="Write the joke, dialogue, or description of the moment here..."
                      rows={6}
                      style={{ ...inputStyle, resize: 'vertical', fontFamily: "'Caveat', cursive", fontSize: '1.2rem' }}
                    />
                  </div>

                  <div className="memory-card" style={{ padding: '24px' }}>
                    <label style={labelStyle}>Involved Members</label>
                    <input
                      type="text"
                      value={formData.involvedMembers}
                      onChange={(e) => setFormData({ ...formData, involvedMembers: e.target.value })}
                      placeholder="e.g. Garv, Ayush, Parv"
                      style={inputStyle}
                    />
                  </div>
                </div>
              )}

              {/* Core details */}
              <div className="memory-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <h3 className="font-display" style={{ fontSize: '1.1rem', color: '#2C1A0E', marginBottom: '4px' }}>
                  {uploadType === 'joke' ? 'Joke Details' : 'Memory Details'}
                </h3>

                <div>
                  <label style={labelStyle}>{uploadType === 'joke' ? 'Joke Title' : 'Title'}</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder={uploadType === 'joke' ? 'e.g. The Night of 1000 Roasts' : 'Give this memory a name...'}
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={labelStyle}>{uploadType === 'joke' ? 'Short Description' : 'Caption'}</label>
                  <input
                    type="text"
                    value={formData.caption}
                    onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                    placeholder={uploadType === 'joke' ? 'Context for why this is funny...' : 'One-line summary of the vibe...'}
                    style={inputStyle}
                  />
                </div>

                {uploadType === 'media' && (
                  <div>
                    <label style={labelStyle}>Story</label>
                    <textarea
                      value={formData.storyText}
                      onChange={(e) => setFormData({ ...formData, storyText: e.target.value })}
                      placeholder="Add more context, the full story..."
                      rows={4}
                      style={{ ...inputStyle, resize: 'vertical' }}
                    />
                  </div>
                )}

                {uploadType !== 'joke' && (
                  <>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={labelStyle}>Year</label>
                        <select
                          value={formData.year}
                          onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                          style={{ ...inputStyle, cursor: 'pointer' }}
                        >
                          {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                        </select>
                      </div>
                      <div>
                        <label style={labelStyle}>Uploader</label>
                        <select
                          value={uploaderName}
                          onChange={(e) => setUploaderName(e.target.value as MemberName)}
                          style={{ ...inputStyle, cursor: 'pointer' }}
                        >
                          {MEMBERS.map((m) => <option key={m} value={m}>{m}</option>)}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label style={labelStyle}>Event Name</label>
                      <input
                        type="text"
                        value={formData.eventName}
                        onChange={(e) => setFormData({ ...formData, eventName: e.target.value })}
                        placeholder="Ayush's Birthday, Holi 2023, Road Trip..."
                        style={inputStyle}
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>Location</label>
                      <input
                        type="text"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        placeholder="Delhi, Shimla, Garv's place..."
                        style={inputStyle}
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>Memory is about</label>
                      <input
                        type="text"
                        value={formData.memoryAbout}
                        onChange={(e) => setFormData({ ...formData, memoryAbout: e.target.value })}
                        placeholder="e.g. Garv, Ayush or leave blank for everyone"
                        style={inputStyle}
                      />
                    </div>
                  </>
                )}

                {uploadType === 'joke' && (
                  <div>
                    <label style={labelStyle}>Uploaded By</label>
                    <select
                      value={uploaderName}
                      onChange={(e) => setUploaderName(e.target.value as MemberName)}
                      style={{ ...inputStyle, cursor: 'pointer' }}
                    >
                      {MEMBERS.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                )}
              </div>

              {/* Tags */}
              {uploadType !== 'joke' && (
                <div className="memory-card" style={{ padding: '24px' }}>
                  <label style={{ ...labelStyle, marginBottom: '12px' }}>Tags</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {TAGS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        style={{
                          padding: '6px 14px',
                          borderRadius: '999px',
                          border: `1px solid ${selectedTags.includes(tag) ? '#C9A96E' : 'rgba(201,169,110,0.3)'}`,
                          background: selectedTags.includes(tag) ? 'rgba(201,169,110,0.2)' : 'rgba(201,169,110,0.06)',
                          color: selectedTags.includes(tag) ? '#A8843F' : '#8B6E5A',
                          cursor: 'pointer',
                          fontSize: '0.8rem',
                          fontFamily: "'Lato', sans-serif",
                          fontWeight: selectedTags.includes(tag) ? 700 : 400,
                          transition: 'all 0.15s ease',
                        }}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {submitError && (
                <div style={{
                  background: 'rgba(212,132,106,0.15)',
                  border: '1px solid rgba(212,132,106,0.3)',
                  borderRadius: '12px',
                  padding: '16px 20px',
                  color: '#C06040',
                  fontSize: '0.9rem',
                  fontFamily: "'Lato', sans-serif",
                }}>
                  ⚠️ {submitError}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting}
                style={{
                  width: '100%',
                  padding: '16px',
                  borderRadius: '16px',
                  border: 'none',
                  background: submitting
                    ? '#E8DCCF'
                    : 'linear-gradient(135deg, #C9A96E 0%, #A8843F 100%)',
                  color: submitting ? '#8B6E5A' : '#FAF7F2',
                  fontWeight: 700,
                  fontSize: '1.05rem',
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  fontFamily: "'Lato', sans-serif",
                  boxShadow: submitting ? 'none' : '0 4px 16px rgba(168,132,63,0.3)',
                  transition: 'all 0.2s ease',
                }}
              >
                {submitting
                  ? (editId ? 'Saving changes...' : 'Adding to museum...')
                  : (editId ? 'Update Memory ✨' : 'Add to the Museum ✨')}
              </button>
            </form>
          )}

          {/* ─── SUCCESS STEP ─── */}
          {step === 'success' && (
            <div className="memory-card" style={{ padding: '60px 40px', textAlign: 'center' }}>
              <div style={{
                width: '80px', height: '80px', borderRadius: '50%',
                background: 'linear-gradient(135deg, #C9A96E, #A8843F)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 24px',
              }}>
                <CheckCircle size={40} color="#FAF7F2" />
              </div>
              <h2 className="font-display" style={{ fontSize: '2rem', color: '#2C1A0E', marginBottom: '12px' }}>
                {jokeId ? 'Joke Saved!' : editId ? 'Memory Updated!' : uploadType === 'joke' ? 'Joke Added!' : 'Memory Added!'} 🎉
              </h2>
              <p className="font-hand" style={{ fontSize: '1.2rem', color: '#C9A96E', marginBottom: '32px' }}>
                It&apos;s officially part of the GAPA&apos;S museum now.
              </p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  onClick={() => {
                    setStep('form');
                    setFormData({ title: '', caption: '', storyText: '', year: new Date().getFullYear(), eventName: '', location: '', memoryAbout: '', jokeCategory: 'roast', jokeContent: '', involvedMembers: '' });
                    setSelectedTags([]);
                    setDroppedFiles([]);
                    setSubmitError('');
                  }}
                  style={{
                    padding: '12px 24px', borderRadius: '12px',
                    border: '2px solid #C9A96E', background: 'transparent',
                    color: '#A8843F', fontWeight: 700, cursor: 'pointer',
                    fontFamily: "'Lato', sans-serif",
                  }}
                >
                  Add Another
                </button>
                <a
                  href={uploadType === 'joke' ? '/inside-jokes' : '/gallery'}
                  style={{
                    padding: '12px 24px', borderRadius: '12px', border: 'none',
                    background: 'linear-gradient(135deg, #C9A96E, #A8843F)',
                    color: '#FAF7F2', fontWeight: 700, textDecoration: 'none',
                    fontFamily: "'Lato', sans-serif",
                  }}
                >
                  View {uploadType === 'joke' ? 'Inside Jokes' : 'Gallery'} →
                </a>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />

      {lightboxPreviewIndex !== null && (
        <Lightbox
          items={droppedFiles.map(f => ({
            url: f.url,
            type: (f.file?.type.startsWith('video') || f.url.match(/\.(mp4|mov|webm)/i)) ? 'video' : 'photo' as 'photo' | 'video',
          }))}
          initialIndex={lightboxPreviewIndex}
          onClose={() => setLightboxPreviewIndex(null)}
        />
      )}
    </div>
  );
}
