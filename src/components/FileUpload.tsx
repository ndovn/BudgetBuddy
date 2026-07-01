/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import Papa from 'papaparse';
import { Upload, Lightbulb, Shield, AlertTriangle, CheckCircle } from 'lucide-react';
import { categorizeTransaction } from '../lib/categorize';
import { Transaction } from '../lib/storage';

interface FileUploadProps {
  onDataParsed: (transactions: Transaction[]) => void;
}

const SAMPLE_CSV = `date,description,amount
2026-06-30,Tesco Groceries,32.40
2026-06-29,Starbucks Coffee,4.50
2026-06-28,Spotify Premium Subscription,9.99
2026-06-27,City Bus Ticket,2.50
2026-06-25,Monthly Rent Landlord,550.00
2026-06-24,Odeon Cinema Ticket,12.50
2026-06-23,ASOS Clothing Order,45.00
2026-06-21,Waterstones University Bookstore,22.99
2026-06-20,PureGym Membership,19.99
2026-06-18,Uber Ride to Campus,8.70`;

const SAMPLE_FEB_CSV = `date,description,amount
2026-02-28,Tesco Groceries,24.50
2026-02-27,Pret A Manger Coffee,3.80
2026-02-25,PureGym Membership,19.99
2026-02-24,National Express Coach ticket,15.00
2026-02-20,Monthly Rent Landlord,550.00
2026-02-15,Nandos Dinner with friends,22.00
2026-02-12,Amazon Textbook Order,38.50
2026-02-10,Netflix Subscription,10.99
2026-02-05,Uber Ride to Campus,7.20`;

const SAMPLE_MAR_CSV = `date,description,amount
2026-03-31,Sainsburys Supermarket,41.20
2026-03-30,Costa Coffee,4.20
2026-03-28,Spotify Premium Subscription,9.99
2026-03-27,PureGym Membership,19.99
2026-03-25,Monthly Rent Landlord,550.00
2026-03-22,Gig Concert Ticketmaster,35.00
2026-03-18,ZARA Jeans and Hoodie,55.00
2026-03-14,Uber Eats Pizza,18.50
2026-03-10,Netflix Subscription,10.99
2026-03-05,City Train ticket,14.00`;

const SAMPLE_APR_CSV = `date,description,amount
2026-04-30,Aldi Weekly Shop,28.90
2026-04-29,Starbucks Brew,4.50
2026-04-28,Spotify Premium Subscription,9.99
2026-04-26,Vue Cinema Ticket,11.00
2026-04-25,Monthly Rent Landlord,550.00
2026-04-22,Wagamamas Dining,24.00
2026-04-18,Uber Ride to Library,6.80
2026-04-15,Amazon Prime Subscription,8.99
2026-04-10,PureGym Membership,19.99
2026-04-04,Waterstones Stationery,15.50`;

export default function FileUpload({ onDataParsed }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const [activeSampleMonth, setActiveSampleMonth] = useState<string>('June');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Normalizes headers and returns standard row object or null if invalid
  const processParsedData = (data: any[]): Transaction[] | string => {
    if (!data || data.length === 0) {
      return 'The uploaded CSV file is empty.';
    }

    const firstRow = data[0];
    const originalHeaders = Object.keys(firstRow);
    const lowercaseHeaders = originalHeaders.map(h => h.trim().toLowerCase());

    // Map common header names to date, description, amount
    const dateIdx = lowercaseHeaders.findIndex(h => 
      h.includes('date') || h.includes('time') || h.includes('when')
    );
    const descIdx = lowercaseHeaders.findIndex(h => 
      h.includes('desc') || h.includes('details') || h.includes('payee') || h.includes('narrative') || h.includes('title') || h.includes('memo')
    );
    const amtIdx = lowercaseHeaders.findIndex(h => 
      h.includes('amount') || h.includes('value') || h.includes('price') || h.includes('spent') || h.includes('cost') || h.includes('out')
    );

    if (dateIdx === -1 || descIdx === -1 || amtIdx === -1) {
      return 'Could not identify required columns. Your CSV must contain columns for Date, Description, and Amount.';
    }

    const dateKey = originalHeaders[dateIdx];
    const descKey = originalHeaders[descIdx];
    const amtKey = originalHeaders[amtIdx];

    const parsedTransactions: Transaction[] = [];
    let malformedCount = 0;

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const dateVal = row[dateKey]?.toString().trim() || '';
      const descVal = row[descKey]?.toString().trim() || '';
      const amtValStr = row[amtKey]?.toString().replace(/[^\d.-]/g, '') || ''; // strip currency symbols
      const amtVal = parseFloat(amtValStr);

      if (!dateVal || !descVal || isNaN(amtVal)) {
        malformedCount++;
        continue; // skip malformed rows
      }

      parsedTransactions.push({
        id: `tx_${Date.now()}_${i}_${Math.random().toString(36).substr(2, 5)}`,
        date: dateVal,
        description: descVal,
        amount: Math.abs(amtVal), // Represent expenses as positive values
        category: categorizeTransaction(descVal)
      });
    }

    if (parsedTransactions.length === 0) {
      return 'All rows were malformed or missing key information.';
    }

    return parsedTransactions;
  };

  const handleCsvText = (text: string) => {
    setError(null);
    setSuccess(false);

    Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const result = processParsedData(results.data);
        if (typeof result === 'string') {
          setError(result);
        } else {
          setSuccess(true);
          onDataParsed(result);
        }
      },
      error: (err) => {
        setError(`Failed to parse CSV: ${err.message}`);
      }
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      setError('Please upload a valid CSV file (.csv).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      handleCsvText(text);
    };
    reader.readAsText(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setError(null);

    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      setError('Please upload a valid CSV file (.csv).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      handleCsvText(text);
    };
    reader.readAsText(file);
  };

  const loadSampleData = (month: 'June' | 'February' | 'March' | 'April') => {
    setActiveSampleMonth(month);
    if (month === 'June') {
      handleCsvText(SAMPLE_CSV);
    } else if (month === 'February') {
      handleCsvText(SAMPLE_FEB_CSV);
    } else if (month === 'March') {
      handleCsvText(SAMPLE_MAR_CSV);
    } else if (month === 'April') {
      handleCsvText(SAMPLE_APR_CSV);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-6" id="upload-container">
      {/* Welcome Headings */}
      <div className="text-center mb-10">
        <h2 className="font-display font-bold text-3xl md:text-4xl text-brand-brown tracking-tight mb-3">
          Let’s look at your week.
        </h2>
        <p className="text-brand-blue font-medium max-w-md mx-auto text-base">
          Upload your bank statement CSV to automatically categorize your spending and see how your budget is doing today.
        </p>
      </div>

      {/* Main Grid: Upload & Supporting Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-6 items-stretch">
        
        {/* Upload Zone */}
        <div 
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`md:col-span-4 upload-dashed-border bg-white p-8 md:p-12 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 group ${
            isDragging ? 'bg-brand-blue-soft/50 scale-[1.01]' : 'hover:bg-brand-card hover:scale-[1.005]'
          }`}
          id="drop-zone"
          role="button"
          tabIndex={0}
          aria-label="Upload CSV statement. Drag and drop file here, or click to browse."
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              fileInputRef.current?.click();
            }
          }}
        >
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".csv"
            className="hidden"
            id="file-input"
          />

          <div className="w-16 h-16 rounded-full bg-brand-blue-soft flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
            <Upload className="w-8 h-8 text-brand-brown" aria-hidden="true" />
          </div>

          <h3 className="font-display font-semibold text-xl text-brand-brown mb-2">
            Drop your statement here
          </h3>
          <p className="text-xs font-semibold text-brand-blue tracking-wide uppercase mb-6">
            CSV bank statements only
          </p>

          <div className="flex flex-wrap justify-center gap-2">
            <span className="px-3 py-1 bg-brand-bg rounded-full text-xs font-medium text-brand-blue">
              statement.csv
            </span>
            <span className="px-3 py-1 bg-brand-bg rounded-full text-xs font-medium text-brand-blue">
              monzo_export.csv
            </span>
          </div>
        </div>

        {/* Asymmetric Side cards */}
        <div className="md:col-span-2 flex flex-col gap-6">
          
          {/* Tip Card */}
          <div className="bg-brand-blue-soft p-6 rounded-2xl flex flex-col justify-between h-full shadow-sm">
            <div className="text-brand-brown mb-4">
              <Lightbulb className="w-8 h-8" aria-hidden="true" />
            </div>
            <div>
              <h4 className="font-display font-semibold text-sm text-brand-brown tracking-wide uppercase mb-1">
                Budget Tip
              </h4>
              <p className="text-sm text-brand-blue font-medium leading-relaxed">
                Students save an average of £45/month by identifying auto-renewing entertainment subscriptions.
              </p>
            </div>
          </div>

          {/* Security Card */}
          <div className="bg-brand-card border border-brand-border p-6 rounded-2xl flex flex-col justify-between h-full shadow-sm">
            <div className="text-brand-brown mb-4">
              <Shield className="w-8 h-8" aria-hidden="true" />
            </div>
            <div>
              <h4 className="font-display font-semibold text-sm text-brand-brown tracking-wide uppercase mb-1">
                100% Private
              </h4>
              <p className="text-sm text-brand-brown/80 font-medium leading-relaxed">
                Your statements are processed strictly inside your browser. No financial data ever leaves your device.
              </p>
            </div>
          </div>

        </div>

      </div>

      {/* Feedback & Actions */}
      <div className="mt-8 flex flex-col items-center">
        {error && (
          <div className="mb-4 flex items-center gap-2 px-4 py-3 bg-red-50 text-brand-red rounded-xl border border-red-200 text-sm font-medium animate-fade-in" role="alert">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-4 flex items-center gap-2 px-4 py-3 bg-green-50 text-brand-green rounded-xl border border-green-200 text-sm font-medium animate-fade-in" role="status">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <span>CSV loaded and categorized successfully!</span>
          </div>
        )}

        <div className="flex flex-col items-center gap-4 w-full">
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="px-8 py-3 bg-brand-brown text-white hover:bg-brand-brown/90 transition-all rounded-full font-semibold text-sm shadow-sm hover:shadow-md cursor-pointer active:scale-95"
            >
              Upload Statement
            </button>
          </div>

          <div className="w-full max-w-lg border-t border-brand-border/60 my-2 pt-4 text-center">
            <span className="text-xs font-bold text-brand-blue tracking-wide uppercase block mb-3">
              Or load pre-made student sample data
            </span>
            <div className="flex flex-wrap justify-center gap-2">
              <button 
                onClick={() => loadSampleData('February')}
                className="px-4 py-2 bg-white hover:bg-brand-card text-brand-brown text-xs font-bold border border-brand-border rounded-full shadow-sm hover:shadow transition-all active:scale-95 cursor-pointer"
              >
                February Sample
              </button>
              <button 
                onClick={() => loadSampleData('March')}
                className="px-4 py-2 bg-white hover:bg-brand-card text-brand-brown text-xs font-bold border border-brand-border rounded-full shadow-sm hover:shadow transition-all active:scale-95 cursor-pointer"
              >
                March Sample
              </button>
              <button 
                onClick={() => loadSampleData('April')}
                className="px-4 py-2 bg-white hover:bg-brand-card text-brand-brown text-xs font-bold border border-brand-border rounded-full shadow-sm hover:shadow transition-all active:scale-95 cursor-pointer"
              >
                April Sample
              </button>
              <button 
                onClick={() => loadSampleData('June')}
                className="px-4 py-2 bg-white hover:bg-brand-card text-brand-brown text-xs font-bold border border-brand-border rounded-full shadow-sm hover:shadow transition-all active:scale-95 cursor-pointer"
              >
                June Sample (Default)
              </button>
            </div>
          </div>
        </div>

        <p className="mt-4 text-xs font-medium text-brand-blue">
          Supports date, description, and amount formatted CSVs.
        </p>
      </div>
    </div>
  );
}
