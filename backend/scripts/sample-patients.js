/**
 * Full records for the 20 sample patients used by `npm run seed:appointments`.
 * All people, numbers and IDs are made up:
 *  - mobile numbers 0300-0000-1xx, alternate numbers 0311-0000-1xx
 *  - CNICs start with 00000- (not a real district code)
 *  - emails use the reserved example.com domain
 *  - policy numbers start with SAMPLE-
 */

const insurers = ['Sample Health Insurance', 'Demo Care Assurance', 'Example Life & Health'];

// [fullName, gender, age, city, province, maritalStatus, fatherOrHusband, bloodGroup,
//  department, visitType, chiefComplaint, currentSymptoms, symptomsDaysAgo,
//  medicalHistory, previousSurgeries, currentMedications, allergies, chronicConditions, familyHistory,
//  emergencyContact, emergencyRelation, hasInsurance, insuranceType, paymentMethod, referralSource]
const rows = [
  ['Ali Hassan', 'Male', 34, 'Lahore', 'Punjab', 'Married', 'Hassan Raza', 'B+',
    'Cardiology', 'New', 'Chest pain on exertion', 'Tightness in chest when climbing stairs, settles with rest', 10,
    'Mild hypertension diagnosed 2023', 'None', 'Amlodipine 5 mg once daily', 'None known', 'Hypertension', 'Father had a heart attack at 58',
    'Sadia Ali', 'Spouse', true, 'Corporate', 'Insurance', 'Doctor referral'],
  ['Sara Ahmed', 'Female', 28, 'Karachi', 'Sindh', 'Single', 'Ahmed Khan', 'O+',
    'Dermatology', 'New', 'Skin rash and itching', 'Red itchy patches on both forearms', 14,
    'Childhood eczema', 'None', 'Cetirizine 10 mg as needed', 'Penicillin', 'None', 'Mother has eczema',
    'Ahmed Khan', 'Father', false, '', 'Card', 'Website'],
  ['Omar Farooq', 'Male', 52, 'Islamabad', 'Islamabad Capital Territory', 'Married', 'Farooq Ahmed', 'A+',
    'Cardiology', 'Follow-up', 'High blood pressure follow-up', 'Occasional morning headaches', 30,
    'Hypertension for 8 years', 'Appendectomy (2004)', 'Losartan 50 mg, Aspirin 75 mg', 'None known', 'Hypertension, high cholesterol', 'Both parents hypertensive',
    'Nadia Omar', 'Spouse', true, 'Health Insurance', 'Insurance', 'Returning patient'],
  ['Zara Sheikh', 'Female', 7, 'Lahore', 'Punjab', 'Single', 'Imran Sheikh', 'O+',
    'Pediatrics', 'New', 'Recurring fever', 'Fever on and off with sore throat', 5,
    'Tonsillitis twice last year', 'None', 'Paracetamol syrup as needed', 'None known', 'None', 'No significant history',
    'Imran Sheikh', 'Father', true, 'Private', 'Insurance', 'Friend or family'],
  ['Hamza Iqbal', 'Male', 41, 'Rawalpindi', 'Punjab', 'Married', 'Iqbal Hussain', 'B+',
    'Orthopedics', 'New', 'Knee pain after sports injury', 'Swelling and pain in right knee after football', 7,
    'No major illness', 'None', 'Ibuprofen 400 mg as needed', 'None known', 'None', 'No significant history',
    'Ayesha Hamza', 'Spouse', false, '', 'Cash', 'Walk-in'],
  ['Maryam Aslam', 'Female', 36, 'Karachi', 'Sindh', 'Married', 'Aslam Pervez', 'A-',
    'Gynecology', 'Follow-up', 'Pregnancy check-up', '24 weeks pregnant, routine antenatal visit', 0,
    'Second pregnancy, first delivery normal', 'None', 'Folic acid, iron supplements', 'None known', 'None', 'Mother had gestational diabetes',
    'Aslam Pervez', 'Spouse', true, 'Corporate', 'Insurance', 'Doctor referral'],
  ['Yusuf Khan', 'Male', 67, 'Peshawar', 'Khyber Pakhtunkhwa', 'Widowed', 'Gul Khan', 'O-',
    'Pulmonology', 'Follow-up', 'Shortness of breath', 'Breathless on walking, worse in the mornings', 21,
    'COPD diagnosed 2019, ex-smoker', 'Cataract surgery (2021)', 'Tiotropium inhaler, Salbutamol inhaler', 'Sulfa drugs', 'COPD', 'Brother had lung disease',
    'Bilal Khan', 'Son', true, 'Government', 'Insurance', 'Returning patient'],
  ['Aisha Raza', 'Female', 19, 'Lahore', 'Punjab', 'Single', 'Raza Ali', 'AB+',
    'Neurology', 'New', 'Migraine headaches', 'One-sided headaches with light sensitivity, 2–3 times a week', 60,
    'No major illness', 'None', 'Paracetamol as needed', 'None known', 'None', 'Mother has migraines',
    'Raza Ali', 'Father', false, '', 'Card', 'Social media'],
  ['Danish Malik', 'Male', 45, 'Multan', 'Punjab', 'Married', 'Malik Aslam', 'B-',
    'General Medicine', 'Follow-up', 'Type 2 diabetes review', 'Increased thirst, sugar readings around 180', 14,
    'Type 2 diabetes since 2020', 'None', 'Metformin 1000 mg twice daily', 'None known', 'Type 2 diabetes', 'Father diabetic',
    'Fariha Danish', 'Spouse', true, 'Corporate', 'Insurance', 'Returning patient'],
  ['Hina Javed', 'Female', 31, 'Faisalabad', 'Punjab', 'Married', 'Javed Akhtar', 'A+',
    'Psychiatry', 'New', 'Anxiety and poor sleep', 'Racing thoughts at night, waking up tired', 45,
    'No major illness', 'C-section (2022)', 'None', 'None known', 'None', 'No significant history',
    'Javed Akhtar', 'Spouse', false, '', 'Bank Transfer', 'Doctor referral'],
  ['Saad Qureshi', 'Male', 12, 'Islamabad', 'Islamabad Capital Territory', 'Single', 'Adnan Qureshi', 'O+',
    'ENT', 'New', 'Ear infection', 'Left ear pain and reduced hearing', 3,
    'Frequent colds', 'Adenoidectomy (2019)', 'None', 'Amoxicillin', 'None', 'No significant history',
    'Adnan Qureshi', 'Father', true, 'Private', 'Insurance', 'Website'],
  ['Noor Fatima', 'Female', 58, 'Karachi', 'Sindh', 'Married', 'Abdul Rehman', 'B+',
    'Endocrinology', 'Follow-up', 'Thyroid check', 'Tiredness and weight gain', 90,
    'Hypothyroidism since 2018', 'Gallbladder removal (2015)', 'Levothyroxine 75 mcg daily', 'None known', 'Hypothyroidism', 'Sister has thyroid disease',
    'Abdul Rehman', 'Spouse', true, 'Health Insurance', 'Insurance', 'Returning patient'],
  ['Bilal Shah', 'Male', 26, 'Lahore', 'Punjab', 'Single', 'Shahid Shah', 'O+',
    'Gastroenterology', 'New', 'Acid reflux', 'Burning in chest after meals, worse at night', 20,
    'No major illness', 'None', 'Omeprazole 20 mg (self-started)', 'None known', 'None', 'No significant history',
    'Shahid Shah', 'Father', false, '', 'Cash', 'Walk-in'],
  ['Iqra Hussain', 'Female', 3, 'Rawalpindi', 'Punjab', 'Single', 'Kamran Hussain', 'A+',
    'Pediatrics', 'New', 'Vaccination visit', 'Healthy, due for scheduled vaccines', 0,
    'Born full-term, healthy', 'None', 'None', 'None known', 'None', 'No significant history',
    'Kamran Hussain', 'Father', true, 'Corporate', 'Insurance', 'Friend or family'],
  ['Tariq Mehmood', 'Male', 72, 'Lahore', 'Punjab', 'Married', 'Mehmood Ali', 'A-',
    'Ophthalmology', 'New', 'Blurred vision', 'Gradual blurring in both eyes, glare at night', 120,
    'Type 2 diabetes, hypertension', 'Knee replacement (2018)', 'Metformin, Amlodipine', 'None known', 'Diabetes, hypertension', 'Father had glaucoma',
    'Shazia Tariq', 'Spouse', true, 'Government', 'Insurance', 'Doctor referral'],
  ['Fiza Anwar', 'Female', 44, 'Karachi', 'Sindh', 'Divorced', 'Anwar Saeed', 'O+',
    'Orthopedics', 'New', 'Lower back pain', 'Dull lower back pain, worse after sitting long hours', 30,
    'No major illness', 'None', 'Diclofenac gel', 'Aspirin', 'None', 'No significant history',
    'Anwar Saeed', 'Father', false, '', 'Card', 'Website'],
  ['Kashif Nadeem', 'Male', 38, 'Quetta', 'Balochistan', 'Married', 'Nadeem Akbar', 'B+',
    'General Medicine', 'New', 'Annual check-up', 'No current complaints', 0,
    'No major illness', 'None', 'None', 'None known', 'None', 'Father had high cholesterol',
    'Rubina Kashif', 'Spouse', true, 'Corporate', 'Insurance', 'Company health plan'],
  ['Rabia Saleem', 'Female', 23, 'Islamabad', 'Islamabad Capital Territory', 'Single', 'Saleem Akhtar', 'AB-',
    'Dermatology', 'Follow-up', 'Acne treatment', 'Acne on face and back, some scarring', 180,
    'Polycystic ovary syndrome', 'None', 'Topical adapalene', 'None known', 'PCOS', 'No significant history',
    'Saleem Akhtar', 'Father', false, '', 'Card', 'Social media'],
  ['Asad Butt', 'Male', 61, 'Sialkot', 'Punjab', 'Married', 'Butt Muhammad', 'A+',
    'Cardiology', 'Emergency', 'Irregular heartbeat', 'Palpitations and dizziness since yesterday', 1,
    'Atrial fibrillation diagnosed 2024', 'Angioplasty (2020)', 'Apixaban 5 mg, Bisoprolol 2.5 mg', 'None known', 'Atrial fibrillation, coronary artery disease', 'Brother had a stroke',
    'Samina Asad', 'Spouse', true, 'Health Insurance', 'Insurance', 'Emergency'],
  ['Mahnoor Tahir', 'Female', 15, 'Lahore', 'Punjab', 'Single', 'Tahir Mahmood', 'B+',
    'Pulmonology', 'Follow-up', 'Asthma review', 'Wheezing during exercise, using reliever more often', 14,
    'Asthma since age 6', 'None', 'Budesonide inhaler, Salbutamol inhaler', 'Dust mites', 'Asthma', 'Father has asthma',
    'Tahir Mahmood', 'Father', true, 'Private', 'Insurance', 'Returning patient'],
];

const DAY = 24 * 60 * 60 * 1000;
const streets = ['Main Boulevard', 'Canal Road', 'Jinnah Avenue', 'Mall Road', 'University Road', 'Garden Town', 'Model Town', 'Gulberg'];

function samplePatients(now = Date.now()) {
  return rows.map((r, i) => {
    const [fullName, gender, age, city, state, maritalStatus, fatherOrHusband, bloodGroup,
      department, visitType, chiefComplaint, currentSymptoms, symptomsDaysAgo,
      medicalHistory, previousSurgeries, currentMedications, allergies, chronicConditions, familyHistory,
      emergencyContact, emergencyRelation, hasInsurance, insuranceType, paymentMethod, referralSource] = r;
    const n = 101 + i;
    const address = `House ${10 + i * 7}, Street ${3 + (i % 9)}, ${streets[i % streets.length]}, ${city}`;
    const minor = age < 18;
    return {
      mobileNumber: `0300-0000-${n}`,
      details: {
        fullName,
        gender,
        age,
        fatherOrHusband,
        cnic: minor ? null : `00000-0000${n}-${(i % 9) + 1}`,
        bloodGroup,
        maritalStatus,
        alternateNumber: `0311-0000-${n}`,
        email: `${fullName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
        address,
        city,
        state,
        country: 'Pakistan',
        emergencyContact,
        emergencyContactNo: `0321-0000-${n}`,
        emergencyRelation,
        chiefComplaint,
        currentSymptoms,
        symptomsSince: new Date(now - symptomsDaysAgo * DAY),
        medicalHistory,
        previousSurgeries,
        currentMedications,
        allergies,
        chronicConditions,
        familyHistory,
        insuranceProvider: hasInsurance ? insurers[i % insurers.length] : null,
        policyNumber: hasInsurance ? `SAMPLE-POL-${n}` : null,
        insuranceType: hasInsurance ? insuranceType : null,
        billingAddress: address,
        paymentMethod,
        department,
        visitType,
        referralSource,
        consent: true,
        privacyAgreement: true,
        guardianSignature: minor ? `${fatherOrHusband} (parent/guardian)` : null,
      },
    };
  });
}

module.exports = { samplePatients };
