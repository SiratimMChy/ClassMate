"use client";

import { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import PageHero from '../components/PageHero';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const formInputCls =
  'w-full rounded border border-slate-400 bg-transparent px-2.5 py-1.5 font-serif text-sm text-black outline-none focus:border-blue-600';

export default function PermissionPage() {
  useDocumentTitle('Venue Permission Form — ClassMate');

  const formRef = useRef(null);
  const [downloading, setDownloading] = useState(false);
  const [form, setForm] = useState({
    deptClub: '',
    programName: '',
    objectives: '',
    sponsor: '',
    dateFrom: '',
    dateTo: '',
    timeFrom: '',
    timeTo: '',
    chiefGuest: '',
    specialGuest: '',
    attendeesUni: '',
    attendeesOut: '',
    responsiblePerson: '',
  });

  const handleChange = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleDownloadPDF = async () => {
    if (!formRef.current) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(formRef.current, { scale: 2, backgroundColor: '#ffffff' });
      const pdf = new jsPDF('p', 'pt', 'a4');
      const w = pdf.internal.pageSize.getWidth() - 40;
      const h = (canvas.height * w) / canvas.width;
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 20, 20, w, h);
      pdf.save('LeadingUniversity_GalleryRoomPermission.pdf');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <PageHero
        eyebrow="Campus Request Form"
        eyebrowIcon="fa-map-marker-alt"
        title="Venue &amp; Booth"
        highlight="Permission"
        subtitle="Prepare an official Gallery, Room, or Booth permission application for Leading University."
      />

      <main className="relative z-10 mx-auto -mt-12 w-full max-w-4xl flex-1 px-4 pb-20 sm:px-6 lg:px-8">
        {/* Printable Formal Sheet */}
        <div
          ref={formRef}
          className="print-sheet rounded-2xl border border-slate-300 bg-white p-6 font-serif text-black shadow-xl shadow-zinc-900/5 sm:p-11"
        >
          <div className="relative border-b-2 border-black pb-4 text-center sm:pt-2">
            <img
              src="/images/leadingLogo.png"
              alt="Leading University Logo"
              className="mx-auto mb-2 h-16 object-contain sm:absolute sm:left-2 sm:top-0 sm:mb-0 sm:h-[70px]"
            />
            <h2 className="text-xl font-bold sm:text-2xl">Leading University, Sylhet</h2>
            <h3 className="text-sm sm:text-base">Ragib Nagar, Kamal Bazar, Sylhet-3112</h3>
            <p className="text-xs sm:text-sm">Phone: +880-821-720303-4, Fax: 880-821-720307</p>
          </div>

          <div className="mt-5 text-sm leading-relaxed">
            To
            <br />
            The Registrar
            <br />
            Leading University, Sylhet
          </div>

          <p className="mt-4 text-sm font-bold underline">
            Subject: Permission for using Gallery/Room/Booth.
          </p>
          <p className="mt-3 text-sm">Dear Sir,</p>
          <p className="mt-2 text-sm leading-relaxed">
            I would like to use subject Gallery/Room/Booth and the details of the event is furnished
            below:
          </p>

          <div className="mt-4 space-y-3 text-sm">
            {[
              { label: 'Name of the Department / Club:', field: 'deptClub', ph: 'Enter department or club name' },
              { label: 'Name of the Program:', field: 'programName', ph: 'Enter program name' },
              { label: 'Objectives of the Program:', field: 'objectives', ph: 'Enter objectives' },
              { label: 'Name of the Sponsor:', field: 'sponsor', ph: 'Enter sponsor name' },
            ].map((item) => (
              <div key={item.field}>
                <label className="mb-1 block font-semibold">{item.label}</label>
                <input
                  type="text"
                  placeholder={item.ph}
                  value={form[item.field]}
                  onChange={handleChange(item.field)}
                  className={formInputCls}
                />
              </div>
            ))}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-semibold">Date(s):</label>
                <div className="flex items-center gap-2">
                  <span>From</span>
                  <input
                    type="date"
                    value={form.dateFrom}
                    onChange={handleChange('dateFrom')}
                    className={formInputCls}
                  />
                  <span>to</span>
                  <input
                    type="date"
                    value={form.dateTo}
                    onChange={handleChange('dateTo')}
                    className={formInputCls}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold">Time:</label>
                <div className="flex items-center gap-2">
                  <span>From</span>
                  <input
                    type="time"
                    value={form.timeFrom}
                    onChange={handleChange('timeFrom')}
                    className={formInputCls}
                  />
                  <span>to</span>
                  <input
                    type="time"
                    value={form.timeTo}
                    onChange={handleChange('timeTo')}
                    className={formInputCls}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block font-semibold">Chief Guest:</label>
              <input
                type="text"
                placeholder="Enter chief guest name"
                value={form.chiefGuest}
                onChange={handleChange('chiefGuest')}
                className={formInputCls}
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold">
                Special Guest / Any outside Invitees:
              </label>
              <input
                type="text"
                placeholder="Enter special guest names"
                value={form.specialGuest}
                onChange={handleChange('specialGuest')}
                className={formInputCls}
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold">No. of Attendees:</label>
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <span>a. Inside University:</span>
                  <input
                    type="text"
                    placeholder="Number"
                    value={form.attendeesUni}
                    onChange={handleChange('attendeesUni')}
                    className="w-24 rounded border border-slate-400 px-2 py-1 text-sm outline-none focus:border-blue-600"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span>b. Outside University:</span>
                  <input
                    type="text"
                    placeholder="Number"
                    value={form.attendeesOut}
                    onChange={handleChange('attendeesOut')}
                    className="w-24 rounded border border-slate-400 px-2 py-1 text-sm outline-none focus:border-blue-600"
                  />
                </div>
              </div>
            </div>

            <p className="pt-2">
              Verbal Approval from Hon&apos;ble Vice Chancellor before arranging Programs:
            </p>

            <div>
              <label className="mb-1 block font-semibold">Responsible Person from LU:</label>
              <input
                type="text"
                placeholder="Enter name"
                value={form.responsiblePerson}
                onChange={handleChange('responsiblePerson')}
                className={formInputCls}
              />
            </div>
          </div>

          <div className="mt-10 text-right text-sm font-bold">Applicant Signature</div>

          <h3 className="mt-8 text-center text-base font-bold underline">Office Use</h3>

          <table className="print-table mt-3 w-full border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50">
                <th className="border border-black px-3 py-2 text-left" />
                <th className="border border-black px-3 py-2 text-left">Signature</th>
                <th className="border border-black px-3 py-2 text-left">Related Concerned</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-black px-3 py-2">1. Availability: Yes/No, Caretaker</td>
                <td className="border border-black px-3 py-2" />
                <td className="border border-black px-3 py-2">1. Asst. Engineer (Electrical):</td>
              </tr>
              <tr>
                <td className="border border-black px-3 py-2">2. Proctor:</td>
                <td className="border border-black px-3 py-2" />
                <td className="border border-black px-3 py-2">2. PRO:</td>
              </tr>
              <tr>
                <td className="border border-black px-3 py-2">3. Registrar:</td>
                <td className="border border-black px-3 py-2" />
                <td className="border border-black px-3 py-2">3. IT:</td>
              </tr>
              <tr>
                <td colSpan={3} className="h-8 border border-black px-3 py-2" />
              </tr>
            </tbody>
          </table>

          <p className="mt-4 text-xs font-bold sm:text-sm">
            N.B: Gallery/Room can be used only for the said purpose and would have to be left in
            proper condition.
          </p>
        </div>

        <div className="print-hide mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-2xs transition-colors hover:border-blue-300 hover:text-blue-700"
          >
            <i className="fas fa-print text-xs" /> Print
          </button>
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadPDF}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-7 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:from-blue-400 hover:to-cyan-400 disabled:opacity-70"
          >
            <i className={`fas ${downloading ? 'fa-spinner fa-spin' : 'fa-file-pdf'} text-xs`} />
            {downloading ? 'Generating PDF…' : 'Download PDF'}
          </button>
        </div>
      </main>
    </>
  );
}
