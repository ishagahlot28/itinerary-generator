import React, { useState, useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function App(){
  // Top-level details
  const [title, setTitle] = useState('PLAN.PACK.GO! Itinerary');
  const [author, setAuthor] = useState('Vigovia');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Visa details
  const [visa, setVisa] = useState({ type:'', validity:'', processingDate:'' });

  // Scope (two-column card in figma)
  const [scopeLeft, setScopeLeft] = useState('Flight Tickets And Hotel Vouchers\nWeb Check-In\nSupport');
  const [scopeRight, setScopeRight] = useState('Delivered 3 Days Post Full Payment\nBoarding Pass Delivery Via Email/WhatsApp');

  // Inclusions table (array of rows)
  const [inclusions, setInclusions] = useState([
    { category:'Flight', count:'2', details:'All Flights Mentioned', status:'Awaiting Confirmation' },
    { category:'Travel Tax', count:'2', details:'GST Included', status:'Awaiting Confirmation' },
    { category:'Hotel', count:'2', details:'Airport To Hotel - Hotel To Attractions', status:'Included' },
  ]);

  // Activity table rows
  const [activities, setActivities] = useState([
    { city:'Rio De Janeiro', activity:'Sydney Harbour Cruise & Taronga Zoo', type:'Nature/Sightseeing', time:'2-3 Hours' },
    { city:'Rio De Janeiro', activity:'Sydney Harbour Cruise & Taronga Zoo', type:'Nature/Sightseeing', time:'2-3 Hours' },
  ]);

  // Flight summary (array)
  const [flights, setFlights] = useState([
    { date:'Thu 10 Jan 24', summary:'Fly Air India (AI-123) From Delhi (DEL) To Singapore (SIN)' },
    { date:'Fri 11 Jan 24', summary:'Fly Air India (AI-234) From Singapore (SIN) To Bali (DPS)' },
  ]);

  // Hotel bookings (array)
  const [hotels, setHotels] = useState([
    { city:'Singapore', checkIn:'24/02/2024', checkOut:'26/02/2024', nights:'2', name:'Super Townhouse Oak' },
    { city:'Singapore', checkIn:'26/02/2024', checkOut:'28/02/2024', nights:'2', name:'City Heritage Hotel' },
  ]);

  const [notes, setNotes] = useState('Please ensure passport is valid for 6 months.');
  const [logo, setLogo] = useState(null);

  const previewRef = useRef();

  // Helpers to edit arrays
  function updateInclusion(i, key, value){ setInclusions(s=> s.map((r,idx)=> idx===i? {...r,[key]:value}: r)); }
  function addInclusion(){ setInclusions(s=> [...s,{ category:'', count:'', details:'', status:'' }]); }
  function removeInclusion(i){ setInclusions(s=> s.filter((_,idx)=> idx!==i)); }

  function updateActivity(i,key,value){ setActivities(s=> s.map((r,idx)=> idx===i? {...r,[key]:value}: r)); }
  function addActivity(){ setActivities(s=> [...s,{ city:'', activity:'', type:'', time:'' }]); }
  function removeActivity(i){ setActivities(s=> s.filter((_,idx)=> idx!==i)); }

  function updateFlight(i,key,value){ setFlights(s=> s.map((r,idx)=> idx===i? {...r,[key]:value}: r)); }
  function addFlight(){ setFlights(s=> [...s,{ date:'', summary:'' }]); }
  function removeFlight(i){ setFlights(s=> s.filter((_,idx)=> idx!==i)); }

  function updateHotel(i,key,value){ setHotels(s=> s.map((r,idx)=> idx===i? {...r,[key]:value}: r)); }
  function addHotel(){ setHotels(s=> [...s,{ city:'', checkIn:'', checkOut:'', nights:'', name:'' }]); }
  function removeHotel(i){ setHotels(s=> s.filter((_,idx)=> idx!==i)); }

  function handleLogo(e){ const f = e.target.files?.[0]; if(!f) return; const r = new FileReader(); r.onload=()=> setLogo(r.result); r.readAsDataURL(f); }

  // PDF generation: capture previewRef
  async function generatePdf(){
    if(!previewRef.current) return;
    const element = previewRef.current;
    // scale for better quality
    const canvas = await html2canvas(element, { scale:2, useCORS:true, allowTaint:true });
    const imgData = canvas.toDataURL('image/png');

    const pdf = new jsPDF({ unit:'mm', format:'a4', orientation:'portrait' });
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    const imgProps = pdf.getImageProperties(imgData);
    const imgWidth = pdfWidth;
    const imgHeight = (imgProps.height * imgWidth) / imgProps.width;

    if(imgHeight <= pdfHeight){
      pdf.addImage(imgData,'PNG',0,0,imgWidth,imgHeight);
    } else {
      // multi-page slicing
      const canvasW = canvas.width;
      const canvasH = canvas.height;
      const pxPerMm = canvasW / pdfWidth;
      const pageHeightPx = Math.floor(pdfHeight * pxPerMm);
      let y = 0;
      while(y < canvasH){
        const pageCanvas = document.createElement('canvas');
        pageCanvas.width = canvasW;
        pageCanvas.height = Math.min(pageHeightPx, canvasH - y);
        const ctx = pageCanvas.getContext('2d');
        ctx.drawImage(canvas, 0, y, canvasW, pageCanvas.height, 0, 0, canvasW, pageCanvas.height);
        const pageData = pageCanvas.toDataURL('image/png');
        if(y > 0) pdf.addPage();
        const hMm = pageCanvas.height / pxPerMm;
        pdf.addImage(pageData,'PNG',0,0,pdfWidth,hMm);
        y += pageCanvas.height;
      }
    }

    pdf.save(`${title.replace(/\s+/g,'_') || 'itinerary'}.pdf`);
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Form */}
        <div className="col-span-1 bg-white p-6 rounded-2xl shadow">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Build itinerary</h2>

          <label className="block text-sm text-gray-600">Title</label>
          <input value={title} onChange={e=>setTitle(e.target.value)} className="mt-1 w-full p-2 border rounded" />

          <label className="block text-sm text-gray-600 mt-3">Author</label>
          <input value={author} onChange={e=>setAuthor(e.target.value)} className="mt-1 w-full p-2 border rounded" />

          <div className="flex gap-2 mt-3">
            <div className="flex-1">
              <label className="block text-sm text-gray-600">Start</label>
              <input type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} className="mt-1 w-full p-2 border rounded" />
            </div>
            <div className="flex-1">
              <label className="block text-sm text-gray-600">End</label>
              <input type="date" value={endDate} onChange={e=>setEndDate(e.target.value)} className="mt-1 w-full p-2 border rounded" />
            </div>
          </div>

          <h3 className="mt-4 font-medium">Visa Details</h3>
          <div className="grid grid-cols-3 gap-2 mt-2">
            <input placeholder="Type" value={visa.type} onChange={e=>setVisa(v=>({...v,type:e.target.value}))} className="p-2 border rounded col-span-1" />
            <input placeholder="Validity" value={visa.validity} onChange={e=>setVisa(v=>({...v,validity:e.target.value}))} className="p-2 border rounded col-span-1" />
            <input placeholder="Processing Date" value={visa.processingDate} onChange={e=>setVisa(v=>({...v,processingDate:e.target.value}))} className="p-2 border rounded col-span-1" />
          </div>

          <h3 className="mt-4 font-medium">Scope of Service</h3>
          <textarea value={scopeLeft} onChange={e=>setScopeLeft(e.target.value)} className="mt-1 w-full p-2 border rounded h-20" placeholder="Left column content (bullet lines)" />
          <textarea value={scopeRight} onChange={e=>setScopeRight(e.target.value)} className="mt-1 w-full p-2 border rounded h-20" placeholder="Right column content (details)" />

          <h3 className="mt-4 font-medium">Inclusion Summary</h3>
          <div className="space-y-2 max-h-40 overflow-auto mt-2">
            {inclusions.map((r,i)=> (
              <div key={i} className="grid grid-cols-12 gap-2 items-center">
                <input className="col-span-3 p-1 border rounded" value={r.category} onChange={e=>updateInclusion(i,'category',e.target.value)} />
                <input className="col-span-2 p-1 border rounded" value={r.count} onChange={e=>updateInclusion(i,'count',e.target.value)} />
                <input className="col-span-5 p-1 border rounded" value={r.details} onChange={e=>updateInclusion(i,'details',e.target.value)} />
                <input className="col-span-2 p-1 border rounded" value={r.status} onChange={e=>updateInclusion(i,'status',e.target.value)} />
              </div>
            ))}
            <div className="flex gap-2 mt-2">
              <button onClick={addInclusion} className="flex-1 py-2 rounded bg-purple-700 text-white">Add Row</button>
            </div>
          </div>

          <h3 className="mt-4 font-medium">Activity Table</h3>
          <div className="space-y-2 max-h-40 overflow-auto mt-2">
            {activities.map((a,i)=> (
              <div key={i} className="grid grid-cols-12 gap-2 items-center">
                <input className="col-span-3 p-1 border rounded" placeholder="City" value={a.city} onChange={e=>updateActivity(i,'city',e.target.value)} />
                <input className="col-span-5 p-1 border rounded" placeholder="Activity" value={a.activity} onChange={e=>updateActivity(i,'activity',e.target.value)} />
                <input className="col-span-2 p-1 border rounded" placeholder="Type" value={a.type} onChange={e=>updateActivity(i,'type',e.target.value)} />
                <input className="col-span-2 p-1 border rounded" placeholder="Time" value={a.time} onChange={e=>updateActivity(i,'time',e.target.value)} />
              </div>
            ))}
            <div className="flex gap-2 mt-2">
              <button onClick={addActivity} className="flex-1 py-2 rounded bg-purple-700 text-white">Add Activity</button>
            </div>
          </div>

          <h3 className="mt-4 font-medium">Flight Summary</h3>
          <div className="space-y-2 max-h-40 overflow-auto mt-2">
            {flights.map((f,i)=> (
              <div key={i} className="flex gap-2 items-center">
                <input className="w-40 p-1 border rounded" placeholder="Date" value={f.date} onChange={e=>updateFlight(i,'date',e.target.value)} />
                <input className="flex-1 p-1 border rounded" placeholder="Summary" value={f.summary} onChange={e=>updateFlight(i,'summary',e.target.value)} />
              </div>
            ))}
            <div className="flex gap-2 mt-2">
              <button onClick={addFlight} className="flex-1 py-2 rounded bg-purple-700 text-white">Add Flight</button>
            </div>
          </div>

          <h3 className="mt-4 font-medium">Hotel Bookings</h3>
          <div className="space-y-2 max-h-40 overflow-auto mt-2">
            {hotels.map((h,i)=> (
              <div key={i} className="grid grid-cols-12 gap-2 items-center">
                <input className="col-span-2 p-1 border rounded" placeholder="City" value={h.city} onChange={e=>updateHotel(i,'city',e.target.value)} />
                <input className="col-span-2 p-1 border rounded" placeholder="Check In" value={h.checkIn} onChange={e=>updateHotel(i,'checkIn',e.target.value)} />
                <input className="col-span-2 p-1 border rounded" placeholder="Check Out" value={h.checkOut} onChange={e=>updateHotel(i,'checkOut',e.target.value)} />
                <input className="col-span-1 p-1 border rounded" placeholder="Nights" value={h.nights} onChange={e=>updateHotel(i,'nights',e.target.value)} />
                <input className="col-span-5 p-1 border rounded" placeholder="Hotel Name" value={h.name} onChange={e=>updateHotel(i,'name',e.target.value)} />
              </div>
            ))}
            <div className="flex gap-2 mt-2">
              <button onClick={addHotel} className="flex-1 py-2 rounded bg-purple-700 text-white">Add Hotel</button>
            </div>
          </div>

          <h3 className="mt-4 font-medium">Important Notes</h3>
          <textarea value={notes} onChange={e=>setNotes(e.target.value)} className="mt-1 w-full p-2 border rounded h-24" />

          <h3 className="mt-4 font-medium">Logo</h3>
          <input type="file" accept="image/*" onChange={handleLogo} className="mt-1" />

          <button onClick={generatePdf} className="w-full mt-5 bg-green-600 text-white py-2 rounded">Get Itinerary (Generate PDF)</button>
        </div>

        {/* Right: Preview */}
        <div className="col-span-2">
          <div className="bg-white p-6 rounded-2xl shadow">
            <h2 className="text-xl font-semibold mb-4">Preview</h2>

            <div ref={previewRef} className="mx-auto bg-white border rounded-lg p-6" style={{ width: '794px' }}>
              {/* Header area */}
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-purple-700 font-semibold">Vigovia</div>
                  <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
                  <div className="text-sm text-gray-500">{startDate && new Date(startDate).toLocaleDateString()} {startDate && endDate? '—':''} {endDate && new Date(endDate).toLocaleDateString()}</div>
                </div>
                <div className="text-right">
                  {logo ? (<img src={logo} alt="logo" style={{ width:120, height:60, objectFit:'contain' }} />) : (
                    <div className="w-28 h-14 bg-gray-100 rounded flex items-center justify-center text-sm">Logo</div>
                  )}
                  <div className="text-xs text-gray-500 mt-1">Prepared by {author}</div>
                </div>
              </div>

              <hr className="my-6 border-gray-200" />

              {/* Visa details card */}
              <div className="p-4 rounded-lg border border-gray-200 mb-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-gray-700">Visa Details</div>
                  <div className="text-sm text-gray-500">{visa.processingDate}</div>
                </div>
                <div className="grid grid-cols-3 gap-4 mt-3 text-sm text-gray-600">
                  <div className="p-2 rounded-lg bg-purple-50">Type: {visa.type}</div>
                  <div className="p-2 rounded-lg bg-purple-50">Validity: {visa.validity}</div>
                  <div className="p-2 rounded-lg bg-purple-50">Processing: {visa.processingDate}</div>
                </div>
              </div>

              {/* Scope of Service */}
              <div className="mb-4">
                <div className="text-base font-semibold text-gray-800 mb-2">Scope Of Service</div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-purple-50 border border-transparent">
                    {scopeLeft.split('\n').map((l,i)=> <div key={i} className="text-sm text-gray-700">{l}</div>)}
                  </div>
                  <div className="p-4 rounded-lg bg-purple-100 border border-transparent">
                    {scopeRight.split('\n').map((l,i)=> <div key={i} className="text-sm text-gray-700">{l}</div>)}
                  </div>
                </div>
              </div>

              {/* Inclusion summary table */}
              <div className="mb-4">
                <div className="text-base font-semibold text-gray-800 mb-2">Inclusion Summary</div>
                <div className="rounded-lg overflow-hidden border">
                  <div className="grid grid-cols-12 gap-0 text-xs bg-purple-700 text-white font-medium p-2">
                    <div className="col-span-3 p-2">Category</div>
                    <div className="col-span-2 p-2">Count</div>
                    <div className="col-span-5 p-2">Details</div>
                    <div className="col-span-2 p-2">Status / Comments</div>
                  </div>
                  {inclusions.map((r,i)=> (
                    <div key={i} className={`grid grid-cols-12 gap-0 text-sm p-2 ${i%2? 'bg-white': 'bg-purple-50'}`}>
                      <div className="col-span-3 p-2">{r.category}</div>
                      <div className="col-span-2 p-2">{r.count}</div>
                      <div className="col-span-5 p-2">{r.details}</div>
                      <div className="col-span-2 p-2">{r.status}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Activity Table */}
              <div className="mb-4">
                <div className="text-base font-semibold text-gray-800 mb-2">Activity Table</div>
                <div className="rounded-lg overflow-hidden border">
                  <div className="grid grid-cols-12 gap-0 text-xs bg-purple-700 text-white font-medium p-2">
                    <div className="col-span-3 p-2">City</div>
                    <div className="col-span-6 p-2">Activity</div>
                    <div className="col-span-2 p-2">Type</div>
                    <div className="col-span-1 p-2">Time</div>
                  </div>
                  {activities.map((a,i)=> (
                    <div key={i} className={`grid grid-cols-12 gap-0 text-sm p-2 ${i%2? 'bg-white': 'bg-purple-50'}`}>
                      <div className="col-span-3 p-2">{a.city}</div>
                      <div className="col-span-6 p-2">{a.activity}</div>
                      <div className="col-span-2 p-2">{a.type}</div>
                      <div className="col-span-1 p-2">{a.time}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Flight Summary */}
              <div className="mb-4">
                <div className="text-base font-semibold text-gray-800 mb-2">Flight Summary</div>
                <div className="space-y-2">
                  {flights.map((f,i)=> (
                    <div key={i} className="p-2 border rounded-lg bg-purple-50 text-sm">{f.date} — {f.summary}</div>
                  ))}
                </div>
              </div>

              {/* Hotel Bookings */}
              <div className="mb-4">
                <div className="text-base font-semibold text-gray-800 mb-2">Hotel Bookings</div>
                <div className="rounded-lg overflow-hidden border">
                  <div className="grid grid-cols-12 gap-0 text-xs bg-purple-700 text-white font-medium p-2">
                    <div className="col-span-3 p-2">City</div>
                    <div className="col-span-2 p-2">Check In</div>
                    <div className="col-span-2 p-2">Check Out</div>
                    <div className="col-span-1 p-2">Nights</div>
                    <div className="col-span-4 p-2">Hotel Name</div>
                  </div>
                  {hotels.map((h,i)=> (
                    <div key={i} className={`grid grid-cols-12 gap-0 text-sm p-2 ${i%2? 'bg-white': 'bg-purple-50'}`}>
                      <div className="col-span-3 p-2">{h.city}</div>
                      <div className="col-span-2 p-2">{h.checkIn}</div>
                      <div className="col-span-2 p-2">{h.checkOut}</div>
                      <div className="col-span-1 p-2">{h.nights}</div>

                    </div>
                  ))}
                </div>
              </div>

              {/* Important Notes */}
              <div className="mb-6 p-4 rounded-lg border bg-white">
                <div className="text-base font-semibold text-gray-800 mb-2">Important Notes</div>
                <div className="text-sm text-gray-700">{notes}</div>
              </div>

              {/* Footer */}
              <div className="pt-4 border-t flex items-center justify-between">
                <div className="text-xs text-gray-600">
                  Vigovia Tech Pvt. Ltd<br />Registered Office: H# 109 Cinnabar Hills, Links Business Park, Karnataka, India<br />Phone: +91-9504041112
                </div>
                <div className="text-right">
                  <div className="text-purple-700 font-semibold">vigovia</div>
                  <div className="text-xs text-gray-500">Plan.Pack.Go</div>
                </div>
              </div>

            </div>

            <div className="text-sm text-gray-600 mt-3">Tip: Preview reflects the PDF. Adjust content above then click "Get Itinerary".</div>
          </div>
        </div>
      </div>
    </div>
  );
}
