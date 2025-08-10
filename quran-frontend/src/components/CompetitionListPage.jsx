import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function CompetitionListPage() {
  const [competitions, setCompetitions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    document.title = 'مسابقات آنلاین';
    console.log("مرحله ۱: شروع دریافت اطلاعات مسابقات...");

    fetch('http://127.0.0.1:8000/api/competitions/')
      .then(response => {
        console.log("مرحله ۲: پاسخ از سرور دریافت شد.", response);
        if (!response.ok) {
          throw new Error(`خطای HTTP! وضعیت: ${response.status}`);
        }
        return response.json();
      })
      .then(data => {
        console.log("مرحله ۳: پاسخ با موفقیت به JSON تبدیل شد.", data);
        setCompetitions(data.results || data);
        setIsLoading(false);
        console.log("مرحله ۴: بارگذاری تمام شد.");
      })
      .catch(error => {
        console.error("مرحله نهایی: یک خطا در زنجیره fetch رخ داد!", error);
        setIsLoading(false);
      });
  }, []);

  if (isLoading) {
    return <div style={{ textAlign: 'center', marginTop: '50px' }}>در حال بارگذاری مسابقات...</div>;
  }

  // این بخش از کرش کردن کامپوننت جلوگیری کرده و خطای احتمالی را نمایش می‌دهد
  if (!Array.isArray(competitions)) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', fontFamily: 'monospace' }}>
        <h3 style={{ color: 'red' }}>خطای داده در فرانت‌اند!</h3>
        <p>داده‌ای که از سرور دریافت شد، یک لیست (آرایه) از مسابقات نیست.</p>
        <p>محتوای واقعی داده دریافت شده:</p>
        <pre style={{ 
          direction: 'ltr', 
          textAlign: 'left', 
          background: '#f0f0f0', 
          padding: '15px',
          borderRadius: '8px',
          border: '1px solid #ccc',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-all'
        }}>
          {JSON.stringify(competitions, null, 2)}
        </pre>
      </div>
    );
  }

  return (
    <div>
      <h2 className="page-title">مسابقات فعال</h2>
      <div className="competition-list">
        {competitions.length > 0 ? (
          competitions.map(comp => (
            <Link to={`/competition/${comp.id}`} key={comp.id} className="competition-card">
              <h3>{comp.title}</h3>
              <p>{comp.description}</p>
              <div className="details-link" style={{ marginTop: '10px', fontWeight: 'bold' }}>
                شرکت در مسابقه &larr;
              </div>
            </Link>
          ))
        ) : (
          <p style={{ textAlign: 'center' }}>در حال حاضر مسابقه فعالی وجود ندارد.</p>
        )}
      </div>
    </div>
  );
}

export default CompetitionListPage;