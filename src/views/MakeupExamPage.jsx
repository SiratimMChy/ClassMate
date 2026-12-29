"use client";

import { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import PageHero from '../components/PageHero';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const cellLabel = 'border border-black bg-slate-50 px-3 py-2 text-xs font-semibold sm:text-sm';
const cellInput = 'border border-black px-2 py-1';
const rawInput = 'w-full bg-transparent px-1 py-1 font-serif text-xs outline-none sm:text-sm';

export default function MakeupExamPage() {
  useDocumentTitle('Makeup Examination Form — ClassMate');

  const formRef = useRef(null);
  const [downloading, setDownloading] = useState(false);
  const [form, setForm] = useState({
    studentId: '',
    studentName: '',
    semester: '',
    department: '',
    courseCode: '',
    courseTitle: '',
    examDate: '',
    courseTeacher: '',
    contact: '',
    midterm: false,
    final: false,
  });

  const handleChange = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const formattedExamDate = form.examDate
    ? new Date(form.examDate).toLocaleDateString('en-GB')
    : '';

  const handleDownloadPDF = async () => {
    if (!formRef.current) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(formRef.current, { scale: 2, backgroundColor: '#ffffff' });
      const pdf = new jsPDF('p', 'pt', 'a4');
      const w = pdf.internal.pageSize.getWidth() - 40;
      const h = (canvas.height * w) / canvas.width;
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 20, 20, w, h);
      pdf.save('LeadingUniversity_MakeupExamForm.pdf');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <PageHero
        eyebrow="Official Exam Form"
        eyebrowIcon="fa-pen-alt"
        title="Makeup Examination"
        highlight="Application"
        subtitle="Fill in the form below — the Admit Card mirrors automatically — and download as A4 PDF."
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
            <h2 className="text-xl font-bold uppercase sm:text-2xl">Leading University</h2>
            <p className="text-sm">Ragibnagar, Sylhet</p>
            <p className="text-sm font-bold">Office of the Controller of Examinations</p>
            <h4 className="mt-1.5 text-base font-bold">Application for Makeup Examinations</h4>
          </div>

          <div className="overflow-x-auto">
            <table className="print-table mt-4 w-full border-collapse">
              <tbody>
                <tr>
                  <td className={cellLabel}>Student ID:</td>
                  <td className={cellInput}>
                    <input
                      type="text"
                      value={form.studentId}
                      onChange={handleChange('studentId')}
                      className={rawInput}
                    />
                  </td>
                  <td className={cellLabel}>Student Name:</td>
                  <td className={cellInput}>
                    <input
                      type="text"
                      value={form.studentName}
                      onChange={handleChange('studentName')}
                      className={rawInput}
                    />
                  </td>
                </tr>
                <tr>
                  <td className={cellLabel}>Semester-Year:</td>
                  <td className={cellInput}>
                    <input
                      type="text"
                      placeholder="Spring/Summer/Fall/20.."
                      value={form.semester}
                      onChange={handleChange('semester')}
                      className={rawInput}
                    />
                  </td>
                  <td className={cellLabel}>Department:</td>
                  <td className={cellInput}>
                    <input
                      type="text"
                      placeholder="CSE / English / Law / BBA ..."
                      value={form.department}
                      onChange={handleChange('department')}
                      className={rawInput}
                    />
                  </td>
                </tr>
                <tr>
                  <td className={cellLabel}>Course Code:</td>
                  <td className={cellInput}>
                    <input
                      type="text"
                      value={form.courseCode}
                      onChange={handleChange('courseCode')}
                      className={rawInput}
                    />
                  </td>
                  <td className={cellLabel}>Course Title:</td>
                  <td className={cellInput}>
                    <input
                      type="text"
                      value={form.courseTitle}
                      onChange={handleChange('courseTitle')}
                      className={rawInput}
                    />
                  </td>
                </tr>
                <tr>
                  <td className={cellLabel}>Date of Exam:</td>
                  <td className={cellInput}>
                    <input
                      type="date"
                      value={form.examDate}
                      onChange={handleChange('examDate')}
                      className={rawInput}
                    />
                  </td>
                  <td className={cellLabel}>Course Teacher:</td>
                  <td className={cellInput}>
                    <input
                      type="text"
                      value={form.courseTeacher}
                      onChange={handleChange('courseTeacher')}
                      className={rawInput}
                    />
                  </td>
                </tr>
                <tr>
                  <td className={cellLabel}>Contact No.:</td>
                  <td className={cellInput}>
                    <input
                      type="text"
                      value={form.contact}
                      onChange={handleChange('contact')}
                      className={rawInput}
                    />
                  </td>
                  <td className={cellLabel}>Examination:</td>
                  <td className="border border-black px-3 py-2 text-xs sm:text-sm">
                    <label className="mr-3 inline-flex cursor-pointer items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={form.midterm}
                        disabled={form.final}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, midterm: e.target.checked }))
                        }
                        className="accent-blue-600"
                      />
                      Mid Term
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={form.final}
                        disabled={form.midterm}
                        onChange={(e) => setForm((prev) => ({ ...prev, final: e.target.checked }))}
                        className="accent-blue-600"
                      />
                      Semester Final
                    </label>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-7 grid gap-4 text-xs sm:grid-cols-2 sm:text-sm">
            <div>1. Signature of Student with Date</div>
            <div>2. Clearance of Office of the Controller of Exams</div>
            <div>3. Signature of Course Teacher</div>
            <div>4. Signature of Head of the Department</div>
            <div>5. Clearance of Finance and Accounts</div>
          </div>

          <div className="mt-5 space-y-1.5 text-xs sm:text-sm">
            <p className="font-bold">Fees of Makeup Examination:</p>
            <p>i) Mid Term Exam: 1000.00 Tk &nbsp;&nbsp;&nbsp; ii) Final Exam: 1500.00 Tk</p>
            <p>
              <strong>Note:</strong> Student will not be allowed to sit for both Mid Term and
              Semester Final Make-up Examination for the same course.
            </p>
          </div>

          <div className="my-8 border-t border-dashed border-black" />

          <h4 className="mb-3 text-center text-sm font-bold uppercase sm:text-base">
            Admit Card For Make-up Examination
          </h4>

          <div className="overflow-x-auto">
            <table className="print-table w-full border-collapse">
              <tbody>
                <tr>
                  <td className={cellLabel}>Student ID:</td>
                  <td className={cellInput}>
                    <input type="text" value={form.studentId} readOnly className={rawInput} />
                  </td>
                  <td className={cellLabel}>Date of Exam:</td>
                  <td className={cellInput}>
                    <input type="text" value={formattedExamDate} readOnly className={rawInput} />
                  </td>
                </tr>
                <tr>
                  <td className={cellLabel}>Student Name:</td>
                  <td className={cellInput}>
                    <input type="text" value={form.studentName} readOnly className={rawInput} />
                  </td>
                  <td className={cellLabel}>Course Teacher:</td>
                  <td className={cellInput}>
                    <input type="text" value={form.courseTeacher} readOnly className={rawInput} />
                  </td>
                </tr>
                <tr>
                  <td className={cellLabel}>Course Code:</td>
                  <td className={cellInput}>
                    <input type="text" value={form.courseCode} readOnly className={rawInput} />
                  </td>
                  <td className={cellLabel}>Course Title:</td>
                  <td className={cellInput}>
                    <input type="text" value={form.courseTitle} readOnly className={rawInput} />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-4 space-y-2 text-xs sm:text-sm">
            <p>
              Semester-Year:{' '}
              <input
                type="text"
                placeholder="Spring / Summer / Fall / 20.."
                value={form.semester}
                readOnly
                className="border-b border-dotted border-slate-400 bg-transparent px-1 outline-none"
              />
            </p>
            <p>
              Examination:{' '}
              <label className="mr-3 inline-flex items-center gap-1.5">
                <input type="checkbox" checked={form.midterm} disabled readOnly /> Mid Term
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input type="checkbox" checked={form.final} disabled readOnly /> Semester Final
              </label>
            </p>
            <p className="pt-8 text-right font-semibold">Signature of Controller of Examinations</p>
          </div>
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
