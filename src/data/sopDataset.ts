// Structured demo records parsed from MSGI_One_SOP_Enhanced_Demo_Dataset (Pages 1–10)
// Note: Fictional demo data only — replace with institution-approved data before production use.

export interface SopAlumniRow {
  alumniId: string;
  fullName: string;
  department: string;
  degree: string;
  admissionYear: number;
  passingYear: number;
  batch: string;
  currentDesignation: string;
  company: string;
  industryDomain: string;
  workCity: string;
  workCountry: string;
  skills: string[];
  careerInterests: string[];
  higherStudiesStatus: 'No' | 'Completed' | 'Pursuing';
  higherStudiesDegree?: string;
  higherStudiesInstitution?: string;
  higherStudiesCountry?: string;
  entrepreneurStatus: 'Yes' | 'No';
  startupName?: string;
  mentorshipAvailable: 'Yes' | 'No';
  mentorshipDomain?: string;
  verificationStatus: 'Verified' | 'Pending Verification';
  dataSharingConsent: 'Yes' | 'No';
  profileVisibility: 'Visible to MSGI members' | 'Limited';
  demoEmail: string;
}

export interface SopStaffRow {
  staffId: string;
  fullName: string;
  department: string;
  designation: string;
  specialization: string[];
  demoEmail: string;
  officeLocation: string;
  availableForGuidance: 'Yes' | 'No';
}

export interface SopMentorRow {
  mentorId: string;
  mentorName: string;
  mentorType: 'Faculty Mentor' | 'Alumni Mentor';
  department: string;
  currentDesignation: string;
  company: string;
  experienceYears: number;
  expertise: string[];
  availability: string;
  preferredMode: 'Both' | 'On campus' | 'Online';
  demoEmail: string;
}

export interface SopOpportunityRow {
  opportunityId: string;
  title: string;
  type: 'Internship' | 'Freelance' | 'Research' | 'Full-time Job' | 'Referral' | 'Part-time';
  company: string;
  designation: string;
  eligibleDepartments: string;
  requiredSkills: string[];
  eligibility: string;
  location: string;
  workMode: 'Hybrid' | 'Remote' | 'On-site';
  postedByAlumniId: string;
  deadline: string;
  demoApplicationLink: string;
  status: 'Open' | 'Closing Soon' | 'Closed';
}

export interface SopEventRow {
  eventId: string;
  eventName: string;
  type: 'Guest Lecture' | 'Webinar' | 'Workshop' | 'Networking' | 'Reunion';
  audience: string;
  date: string;
  mode: 'Hybrid' | 'On campus' | 'Online';
  venueDetails: string;
  organizer: string;
  demoRegistrationLink: string;
  status: 'Registration Open' | 'Upcoming' | 'Completed';
}

export interface SopProjectRow {
  projectId: string;
  title: string;
  domain: string;
  summary: string;
  requiredSkills: string[];
  ownerAlumniId: string;
  teamSize: number;
  duration: string;
  openPositions: number;
  status: 'In Progress' | 'Completed' | 'Open';
}

export interface SopQuestionRow {
  questionId: string;
  title: string;
  category: string;
  askedByRole: string;
  summary: string;
  answeredByAlumniId: string;
  helpfulCount: number;
  status: 'Answered' | 'Under Review' | 'Open';
}

export interface SopMemoryRow {
  memoryId: string;
  title: string;
  batch: string;
  department: string;
  postedByAlumniId: string;
  description: string;
  demoMediaFilename: string;
  moderationStatus: 'Approved' | 'Pending Review';
}

export interface SopFilterTestCase {
  testId: string;
  scenario: string;
  inputConditions: string;
  expectedResult: string;
  category: string;
}

// Raw pipe-delimited table encoding of Alumni (150 rows: AL001..AL150) for compact, exact column fidelity
const ALUMNI_TABLE = `
AL001|Vikram R|Computer Science|B.E.|2015|2019|2015-2019|DevOps Engineer|Deloitte|Telecommunications|Mumbai|India|Power BI, Linux, TensorFlow, React, Kubernetes, Deep Learning|Entrepreneurship, Higher Studies|No||||Yes|GreenByte Solutions|No||Verified|No|Visible to MSGI members|alumni001@example.com
AL002|Janani P|Information Technology|B.Tech|2020|2024|2020-2024|AI Engineer|Cisco|Product Development|Chennai|India|Machine Learning, AWS, Kubernetes, Python, SQL|Cybersecurity, Software Development|No||||No||No||Pending Verification|Yes|Limited|alumni002@example.com
AL003|Gokul P|Mechanical|B.E.|2007|2011|2007-2011|Project Manager|Cisco|Education Technology|Bengaluru|India|Git, Docker, Figma, React|Cloud Computing, Higher Studies|Completed|M.S.|University of Toronto|United Kingdom|No||No||Pending Verification|Yes|Visible to MSGI members|alumni003@example.com
AL004|Aditya R|Mechanical|B.E.|2010|2014|2010-2014|Cybersecurity Analyst|Wipro|Healthcare Technology|Hyderabad|India|JavaScript, Java, Git|Product Management, Cybersecurity|Pursuing|M.Tech|NUS|Singapore|No||No||Pending Verification|No|Limited|alumni004@example.com
AL005|Bala Krishnan|AI & Data Science|B.E.|2017|2021|2017-2021|AI Engineer|Freshworks|Cybersecurity|Coimbatore|India|Spring Boot, React, SQL, Azure, Python, Power BI|AI/ML, Cybersecurity|Pursuing|M.Sc.|BITS Pilani|India|No||No||Pending Verification|No|Limited|alumni005@example.com
AL006|Praveen Kumar|Computer Science|B.E.|2006|2010|2006-2010|AI Engineer|IBM|Information Technology|Hyderabad|India|Data Analytics, Deep Learning, Node.js, Cybersecurity|Software Development, Higher Studies|No||||No||No||Pending Verification|No|Visible to MSGI members|alumni006@example.com
AL007|Gokul Krishnan|Mechanical|B.E.|2016|2020|2016-2020|UI/UX Designer|Deloitte|Telecommunications|Delhi|India|Figma, Node.js, SQL, Machine Learning, Power BI|Entrepreneurship, Data Science|No||||No||No||Pending Verification|No|Limited|alumni007@example.com
AL008|Ajay S|Information Technology|B.Tech|2008|2012|2008-2012|Data Scientist|Accenture|E-commerce|San Francisco|USA|Git, Cybersecurity, Figma|Software Development, Product Management|Completed|M.S.|NUS|Canada|No||No||Pending Verification|No|Limited|alumni008@example.com
AL009|Divya S|Civil|B.E.|2018|2022|2018-2022|QA Engineer|Google|Consulting|Toronto|Canada|Power BI, Linux, JavaScript, Networking|Software Development, Higher Studies|No||||No||Yes|Entrepreneurship|Verified|Yes|Visible to MSGI members|alumni009@example.com
AL010|Aditya P|AI & Data Science|B.Tech|2009|2013|2009-2013|Network Engineer|ServiceNow|Manufacturing|Delhi|India|Azure, JavaScript, Git, Kubernetes|Product Management, UI/UX|No||||No||No||Verified|No|Limited|alumni010@example.com
AL011|Nithya M|AI & Data Science|B.Tech|2006|2010|2006-2010|Full Stack Developer|IBM|E-commerce|London|United Kingdom|JavaScript, Java, Figma, Deep Learning|Software Development, Data Science|No||||No||Yes|Entrepreneurship|Pending Verification|No|Visible to MSGI members|alumni011@example.com
AL012|Keerthana Menon|Electronics & Communication|B.E.|2012|2016|2012-2016|Network Engineer|Cognizant|Manufacturing|Delhi|India|Deep Learning, Docker, Machine Learning, SQL, Python|Data Science, AI/ML|No||||Yes|NovaLearn Systems|Yes|Cloud Computing|Verified|Yes|Limited|alumni012@example.com
AL013|Manoj Menon|AI & Data Science|B.Tech|2018|2022|2018-2022|Cloud Engineer|Zoho|Healthcare Technology|Dubai|UAE|AWS, TensorFlow, Figma, C++|Entrepreneurship, AI/ML|Completed|MBA|IIT Madras|India|No||No||Pending Verification|Yes|Visible to MSGI members|alumni013@example.com
AL014|Aditya Reddy|Electronics & Communication|B.Tech|2016|2020|2016-2020|Cloud Engineer|Oracle|Banking & Finance|Pune|India|Linux, TensorFlow, SQL, Python|AI/ML, Cybersecurity|Pursuing|M.Tech|University of Manchester|USA|No||No||Verified|Yes|Visible to MSGI members|alumni014@example.com
AL015|Karthik Iyer|Computer Science|B.E.|2021|2025|2021-2025|AI Engineer|Capgemini|Telecommunications|Singapore|Singapore|TensorFlow, Networking, Docker|Higher Studies, Data Science|No||||No||Yes|Data Science|Verified|Yes|Limited|alumni015@example.com
AL016|Kavya Krishnan|Mechanical|B.E.|2011|2015|2011-2015|UI/UX Designer|HCLTech|Product Development|Hyderabad|India|Networking, Kubernetes, AWS, React, Azure, CSS|AI/ML, Entrepreneurship|Pursuing|Ph.D.|University of Manchester|USA|Yes|CampusConnect Tech|No||Pending Verification|No|Limited|alumni016@example.com
AL017|Arun B|Civil|B.Tech|2012|2016|2012-2016|DevOps Engineer|Accenture|Cybersecurity|Hyderabad|India|SQL, Data Analytics, Git, Java|Cloud Computing, Data Science|Completed|MBA|University of Manchester|USA|No||No||Verified|Yes|Visible to MSGI members|alumni017@example.com
AL018|Rohit Nair|Electronics & Communication|B.E.|2009|2013|2009-2013|AI Engineer|Zoho|Information Technology|Chennai|India|Power BI, Data Analytics, Kubernetes|Entrepreneurship, AI/ML|No||||Yes|NovaLearn Systems|No||Verified|Yes|Limited|alumni018@example.com
AL019|Aditya G|Civil|B.Tech|2021|2025|2021-2025|Full Stack Developer|Adobe|Cybersecurity|Hyderabad|India|Git, CSS, Spring Boot, SQL|Cloud Computing, Software Development|No||||No||No||Verified|Yes|Visible to MSGI members|alumni019@example.com
AL020|Suresh Prasad|Mechanical|B.E.|2013|2017|2013-2017|Business Analyst|HCLTech|Cybersecurity|Toronto|Canada|Java, Networking, Azure, Figma, Power BI, React|AI/ML, Entrepreneurship|No||||No||No||Verified|Yes|Visible to MSGI members|alumni020@example.com
AL021|Janani R|AI & Data Science|B.Tech|2021|2025|2021-2025|Cybersecurity Analyst|Cisco|Cybersecurity|Toronto|Canada|CSS, Spring Boot, JavaScript|Entrepreneurship, Product Management|Completed|M.E.|NUS|Singapore|Yes|CampusConnect Tech|Yes|Software Development|Verified|No|Limited|alumni021@example.com
AL022|Lakshmi G|Information Technology|B.Tech|2012|2016|2012-2016|Cybersecurity Analyst|Infosys|Cybersecurity|Dubai|UAE|Node.js, C++, Azure, Cybersecurity|AI/ML, Higher Studies|No||||No||No||Pending Verification|No|Visible to MSGI members|alumni022@example.com
AL023|Arun R|Mechanical|B.E.|2011|2015|2011-2015|AI Engineer|Infosys|E-commerce|Pune|India|Node.js, Deep Learning, Spring Boot, Cybersecurity, Data Analytics, Java|UI/UX, Software Development|Pursuing|Ph.D.|IISc Bengaluru|India|No||No||Verified|Yes|Visible to MSGI members|alumni023@example.com
AL024|Vikram Kumar|Information Technology|B.E.|2019|2023|2019-2023|Product Analyst|Microsoft|Banking & Finance|Hyderabad|India|Machine Learning, HTML, Python, CSS|Higher Studies, Product Management|No||||No||No||Pending Verification|No|Visible to MSGI members|alumni024@example.com
AL025|Sanjay B|AI & Data Science|B.Tech|2017|2021|2017-2021|QA Engineer|Oracle|Manufacturing|Delhi|India|SQL, Figma, C++|Higher Studies, Software Development|No||||No||No||Pending Verification|Yes|Visible to MSGI members|alumni025@example.com
AL026|Aditya Kumar|Civil|B.Tech|2015|2019|2015-2019|Data Analyst|ServiceNow|E-commerce|London|United Kingdom|C++, SQL, Azure|Software Development, AI/ML|Completed|M.S.|IISc Bengaluru|USA|No||No||Verified|No|Visible to MSGI members|alumni026@example.com
AL027|Bala Krishnan|Civil|B.E.|2018|2022|2018-2022|Product Analyst|Infosys|Consulting|Pune|India|Node.js, Spring Boot, Git|Product Management, UI/UX|Pursuing|MBA|IISc Bengaluru|United Kingdom|No||Yes|Software Development|Verified|Yes|Limited|alumni027@example.com
AL028|Madhan B|Civil|B.E.|2008|2012|2008-2012|UI/UX Designer|Amazon|Banking & Finance|Chennai|India|C++, Data Analytics, Python, Figma, Spring Boot|UI/UX, Entrepreneurship|No||||No||No||Pending Verification|Yes|Limited|alumni028@example.com
AL029|Aditya M|Electronics & Communication|B.Tech|2006|2010|2006-2010|QA Engineer|Freshworks|Cybersecurity|Chennai|India|Node.js, Cybersecurity, C++, Data Analytics, JavaScript|Higher Studies, AI/ML|Pursuing|Ph.D.|University of Toronto|Canada|No||No||Pending Verification|Yes|Visible to MSGI members|alumni029@example.com
AL030|Aditya Rajan|Mechanical|B.E.|2021|2025|2021-2025|Data Scientist|Infosys|Information Technology|Dubai|UAE|Java, HTML, Node.js, CSS|Entrepreneurship, Product Management|No||||No||No||Verified|Yes|Limited|alumni030@example.com
AL031|Harini Nair|Electronics & Communication|B.E.|2011|2015|2011-2015|AI Engineer|Deloitte|Telecommunications|Bengaluru|India|Kubernetes, Java, Data Analytics, Machine Learning, JavaScript, Networking|Entrepreneurship, Cybersecurity|No||||No||No||Verified|No|Visible to MSGI members|alumni031@example.com
AL032|Divya R|Mechanical|B.E.|2007|2011|2007-2011|Data Analyst|Accenture|Telecommunications|Coimbatore|India|TensorFlow, Java, Data Analytics, Networking, C++|UI/UX, Software Development|No||||No||No||Pending Verification|No|Limited|alumni032@example.com
AL033|Rahul Nair|Information Technology|B.Tech|2007|2011|2007-2011|QA Engineer|Amazon|E-commerce|Delhi|India|Java, Kubernetes, Node.js, Spring Boot, Cybersecurity|AI/ML, Cybersecurity|No||||No||No||Verified|No|Limited|alumni033@example.com
AL034|Keerthana B|Information Technology|B.Tech|2021|2025|2021-2025|Project Manager|Cognizant|Education Technology|Mumbai|India|Azure, CSS, JavaScript, SQL|UI/UX, Cloud Computing|No||||No||No||Pending Verification|Yes|Limited|alumni034@example.com
AL035|Sneha Reddy|Computer Science|B.E.|2012|2016|2012-2016|Business Analyst|Accenture|Banking & Finance|Hyderabad|India|JavaScript, Linux, Kubernetes, Git|Product Management, Data Science|No||||No||Yes|Higher Studies|Pending Verification|No|Limited|alumni035@example.com
AL036|Arun S|Information Technology|B.Tech|2011|2015|2011-2015|Data Analyst|Microsoft|Banking & Finance|Bengaluru|India|Machine Learning, Azure, TensorFlow, Linux, Cybersecurity|Software Development, Higher Studies|No||||No||No||Pending Verification|No|Visible to MSGI members|alumni036@example.com
AL037|Ishwarya P|Electrical & Electronics|B.E.|2020|2024|2020-2024|Full Stack Developer|PayPal|Manufacturing|Chennai|India|Java, Cybersecurity, SQL, Node.js|Software Development, Cloud Computing|No||||No||No||Pending Verification|No|Limited|alumni037@example.com
AL038|Suresh B|Mechanical|B.E.|2016|2020|2016-2020|AI Engineer|HCLTech|Information Technology|Singapore|Singapore|Cybersecurity, React, Data Analytics, Azure, HTML, CSS|Data Science, AI/ML|No||||No||No||Pending Verification|No|Limited|alumni038@example.com
AL039|Ananya Sharma|Electronics & Communication|B.E.|2014|2018|2014-2018|Network Engineer|Accenture|Healthcare Technology|Hyderabad|India|Node.js, CSS, Java, Machine Learning|Cybersecurity, AI/ML|No||||No||Yes|AI/ML|Pending Verification|No|Limited|alumni039@example.com
AL040|Rahul Krishnan|Electronics & Communication|B.Tech|2013|2017|2013-2017|Software Engineer|ServiceNow|Information Technology|Coimbatore|India|Figma, Kubernetes, Linux, Java, Spring Boot, C++|Product Management, Cloud Computing|No||||No||No||Pending Verification|Yes|Visible to MSGI members|alumni040@example.com
AL041|Sneha Iyer|Civil|B.E.|2009|2013|2009-2013|QA Engineer|Oracle|Education Technology|Mumbai|India|Machine Learning, Python, Node.js, Azure, Spring Boot|AI/ML, Cloud Computing|Completed|M.S.|University of Manchester|United Kingdom|No||No||Verified|Yes|Limited|alumni041@example.com
AL042|Priya Reddy|Information Technology|B.Tech|2007|2011|2007-2011|Project Manager|Atlassian|Product Development|Bengaluru|India|Power BI, Data Analytics, Azure, Networking, AWS, SQL|Higher Studies, UI/UX|No||||No||Yes|Cybersecurity|Verified|Yes|Limited|alumni042@example.com
AL043|Aishwarya Reddy|Civil|B.Tech|2016|2020|2016-2020|Project Manager|Cognizant|Consulting|Mumbai|India|Cybersecurity, Node.js, React|Entrepreneurship, Cybersecurity|Completed|Ph.D.|University of Manchester|India|No||No||Verified|No|Visible to MSGI members|alumni043@example.com
AL044|Rohit G|Electronics & Communication|B.Tech|2017|2021|2017-2021|Software Engineer|Infosys|Cybersecurity|Singapore|Singapore|Kubernetes, Git, JavaScript|Data Science, Cybersecurity|Completed|M.Tech|IISc Bengaluru|India|Yes|CampusConnect Tech|No||Pending Verification|No|Limited|alumni044@example.com
AL045|Lakshmi R|Information Technology|B.E.|2012|2016|2012-2016|Full Stack Developer|Deloitte|Consulting|Hyderabad|India|Data Analytics, TensorFlow, Networking, C++, SQL|Software Development, AI/ML|Pursuing|MBA|Anna University|India|No||No||Verified|No|Visible to MSGI members|alumni045@example.com
AL046|Sanjay M|Electrical & Electronics|B.Tech|2014|2018|2014-2018|DevOps Engineer|Freshworks|Healthcare Technology|Mumbai|India|Power BI, Machine Learning, CSS, Networking, Python, Spring Boot|Entrepreneurship, Cloud Computing|Pursuing|M.S.|Anna University|Canada|No||No||Verified|No|Limited|alumni046@example.com
AL047|Karthik Reddy|AI & Data Science|B.E.|2016|2020|2016-2020|DevOps Engineer|Oracle|Manufacturing|Mumbai|India|Azure, Figma, JavaScript, AWS|Cybersecurity, Higher Studies|No||||No||No||Pending Verification|No|Limited|alumni047@example.com
AL048|Kavya S|AI & Data Science|B.Tech|2007|2011|2007-2011|AI Engineer|Infosys|Manufacturing|Delhi|India|Spring Boot, CSS, Power BI, Azure, Kubernetes, HTML|Cybersecurity, Data Science|No||||No||No||Verified|No|Visible to MSGI members|alumni048@example.com
AL049|Rohit Prasad|AI & Data Science|B.Tech|2009|2013|2009-2013|Network Engineer|HCLTech|Product Development|Dubai|UAE|Cybersecurity, Power BI, Linux|Data Science, UI/UX|Completed|Ph.D.|NUS|Canada|No||No||Verified|Yes|Visible to MSGI members|alumni049@example.com
AL050|Ajay P|AI & Data Science|B.E.|2013|2017|2013-2017|AI Engineer|Freshworks|Product Development|Hyderabad|India|Figma, AWS, SQL, Networking, C++, Power BI|Product Management, Cloud Computing|No||||No||No||Pending Verification|Yes|Limited|alumni050@example.com
AL051|Harini Nair|Electrical & Electronics|B.E.|2021|2025|2021-2025|Data Analyst|Google|Information Technology|Dubai|UAE|Power BI, Cybersecurity, React, JavaScript|Cybersecurity, Higher Studies|No||||No||No||Verified|No|Visible to MSGI members|alumni051@example.com
AL052|Varsha B|Computer Science|B.E.|2017|2021|2017-2021|Cloud Engineer|Zoho|Telecommunications|Delhi|India|Azure, Git, AWS, Linux, Kubernetes, SQL|Product Management, AI/ML|Completed|M.S.|University of Toronto|USA|No||No||Verified|Yes|Visible to MSGI members|alumni052@example.com
AL053|Harini Rajan|Civil|B.E.|2008|2012|2008-2012|Full Stack Developer|Deloitte|Information Technology|Mumbai|India|JavaScript, HTML, Kubernetes, Node.js, Spring Boot|Product Management, Data Science|No||||No||Yes|Cybersecurity|Pending Verification|Yes|Limited|alumni053@example.com
AL054|Keerthana Prasad|Information Technology|B.Tech|2016|2020|2016-2020|Product Analyst|Deloitte|Education Technology|London|United Kingdom|React, Figma, Docker, CSS, Cybersecurity, Kubernetes|AI/ML, Cybersecurity|No||||No||Yes|Product Management|Pending Verification|Yes|Limited|alumni054@example.com
AL055|Ajay B|Information Technology|B.Tech|2021|2025|2021-2025|Cybersecurity Analyst|Atlassian|Healthcare Technology|London|United Kingdom|Azure, Figma, Machine Learning|Cloud Computing, AI/ML|Completed|Ph.D.|IIT Madras|United Kingdom|No||No||Pending Verification|No|Limited|alumni055@example.com
AL056|Aditya V|Electrical & Electronics|B.Tech|2009|2013|2009-2013|Data Analyst|HCLTech|Healthcare Technology|Singapore|Singapore|Cybersecurity, C++, Power BI, React, Figma, Git|Cloud Computing, Data Science|Completed|M.E.|Anna University|United Kingdom|No||Yes|Product Management|Pending Verification|Yes|Visible to MSGI members|alumni056@example.com
AL057|Rohit Reddy|Electrical & Electronics|B.E.|2013|2017|2013-2017|DevOps Engineer|Amazon|Education Technology|London|United Kingdom|Python, TensorFlow, Spring Boot, Azure, Kubernetes|Higher Studies, Entrepreneurship|No||||No||No||Verified|No|Limited|alumni057@example.com
AL058|Sanjay Sharma|Information Technology|B.Tech|2017|2021|2017-2021|Cloud Engineer|Capgemini|Cybersecurity|Chennai|India|Python, Java, HTML, Power BI|Data Science, Cloud Computing|No||||No||No||Pending Verification|No|Limited|alumni058@example.com
AL059|Priya Kumar|Civil|B.Tech|2008|2012|2008-2012|AI Engineer|Infosys|Product Development|Mumbai|India|Figma, Docker, Cybersecurity, HTML|Software Development, Cybersecurity|No||||No||No||Pending Verification|No|Limited|alumni059@example.com
AL060|Lakshmi Reddy|Computer Science|B.E.|2014|2018|2014-2018|Cloud Engineer|Infosys|Telecommunications|Bengaluru|India|Data Analytics, Git, C++, Azure, Power BI|Cloud Computing, Cybersecurity|Completed|MBA|NUS|USA|No||Yes|AI/ML|Verified|Yes|Visible to MSGI members|alumni060@example.com
AL061|Aishwarya Rajan|Electrical & Electronics|B.Tech|2013|2017|2013-2017|DevOps Engineer|Adobe|Product Development|Bengaluru|India|Node.js, Java, Git, Cybersecurity, Deep Learning, Linux|Cybersecurity, AI/ML|No||||No||No||Verified|No|Limited|alumni061@example.com
AL062|Pavithra V|Electrical & Electronics|B.Tech|2006|2010|2006-2010|Network Engineer|TCS|Product Development|Hyderabad|India|Spring Boot, Cybersecurity, C++|Data Science, Entrepreneurship|Completed|M.Sc.|Anna University|USA|No||No||Verified|Yes|Limited|alumni062@example.com
AL063|Aishwarya Rajan|Information Technology|B.E.|2007|2011|2007-2011|Software Engineer|Oracle|Cybersecurity|Mumbai|India|Spring Boot, React, Linux, Java, Deep Learning|Entrepreneurship, Product Management|No||||No||No||Verified|Yes|Visible to MSGI members|alumni063@example.com
AL064|Gokul S|Mechanical|B.E.|2017|2021|2017-2021|UI/UX Designer|Wipro|Product Development|Pune|India|HTML, Linux, JavaScript|Cloud Computing, Cybersecurity|No||||No||No||Pending Verification|No|Visible to MSGI members|alumni064@example.com
AL065|Kavya Nair|Civil|B.E.|2006|2010|2006-2010|UI/UX Designer|Infosys|Banking & Finance|London|United Kingdom|Spring Boot, Kubernetes, Azure, Java, Data Analytics, Cybersecurity|Data Science, Cybersecurity|No||||No||No||Verified|No|Visible to MSGI members|alumni065@example.com
AL066|Ajay M|Information Technology|B.Tech|2016|2020|2016-2020|Full Stack Developer|Accenture|Information Technology|Dubai|UAE|Python, HTML, React, SQL, CSS, Machine Learning|Cybersecurity, Product Management|No||||No||No||Pending Verification|No|Visible to MSGI members|alumni066@example.com
AL067|Arun R|Mechanical|B.Tech|2018|2022|2018-2022|Full Stack Developer|Capgemini|Information Technology|Mumbai|India|Cybersecurity, HTML, Kubernetes, Java, TensorFlow|Entrepreneurship, AI/ML|No||||No||Yes|Product Management|Verified|No|Limited|alumni067@example.com
AL068|Kavya Kumar|Electrical & Electronics|B.Tech|2007|2011|2007-2011|Data Scientist|Amazon|Information Technology|Pune|India|Data Analytics, Spring Boot, Machine Learning, Kubernetes, Cybersecurity, React|Data Science, UI/UX|No||||No||No||Verified|No|Limited|alumni068@example.com
AL069|Suresh V|Mechanical|B.E.|2021|2025|2021-2025|Business Analyst|Capgemini|Banking & Finance|Hyderabad|India|HTML, Networking, Python, Data Analytics, React|Cybersecurity, Software Development|No||||Yes|DataNest Analytics|Yes|Cybersecurity|Pending Verification|Yes|Limited|alumni069@example.com
AL070|Divya Sharma|Civil|B.Tech|2013|2017|2013-2017|Data Scientist|HCLTech|E-commerce|Hyderabad|India|Spring Boot, Power BI, Deep Learning, HTML, Node.js, Machine Learning|Data Science, Higher Studies|No||||No||No||Verified|No|Visible to MSGI members|alumni070@example.com
AL071|Keerthana Menon|Information Technology|B.E.|2009|2013|2009-2013|Product Analyst|Amazon|Telecommunications|London|United Kingdom|Deep Learning, Cybersecurity, JavaScript|Higher Studies, UI/UX|No||||No||No||Pending Verification|Yes|Limited|alumni071@example.com
AL072|Ananya Prasad|AI & Data Science|B.Tech|2015|2019|2015-2019|Business Analyst|Oracle|Consulting|San Francisco|USA|CSS, Power BI, Cybersecurity, Networking, React, C++|Software Development, Data Science|No||||No||No||Verified|Yes|Limited|alumni072@example.com
AL073|Janani P|Electrical & Electronics|B.E.|2016|2020|2016-2020|Software Engineer|Amazon|Telecommunications|Singapore|Singapore|Node.js, Spring Boot, Linux, CSS|UI/UX, Software Development|No||||No||No||Verified|Yes|Visible to MSGI members|alumni073@example.com
AL074|Arun Menon|Information Technology|B.Tech|2020|2024|2020-2024|QA Engineer|Cognizant|E-commerce|Pune|India|Python, Data Analytics, TensorFlow, Figma|AI/ML, Cloud Computing|No||||No||No||Pending Verification|No|Limited|alumni074@example.com
AL075|Sanjay Nair|Computer Science|B.E.|2010|2014|2010-2014|Data Scientist|Zoho|Information Technology|London|United Kingdom|CSS, Networking, HTML, Cybersecurity, Power BI, Java|Software Development, Cloud Computing|No||||No||Yes|Data Science|Pending Verification|No|Limited|alumni075@example.com
AL076|Ananya P|Information Technology|B.Tech|2019|2023|2019-2023|Project Manager|HCLTech|Banking & Finance|Coimbatore|India|HTML, C++, SQL, Docker, Python|UI/UX, Product Management|No||||No||No||Pending Verification|No|Limited|alumni076@example.com
AL077|Pavithra R|Electrical & Electronics|B.E.|2020|2024|2020-2024|Project Manager|TCS|Telecommunications|Delhi|India|Linux, Python, HTML|Product Management, UI/UX|No||||No||No||Verified|No|Limited|alumni077@example.com
AL078|Harini P|Computer Science|B.Tech|2013|2017|2013-2017|Software Engineer|Deloitte|Education Technology|Mumbai|India|Azure, Cybersecurity, React, Linux, Deep Learning, Spring Boot|Product Management, Higher Studies|Completed|Ph.D.|University of Toronto|USA|Yes|DataNest Analytics|Yes|Cloud Computing|Pending Verification|No|Visible to MSGI members|alumni078@example.com
AL079|Sanjay Reddy|Electronics & Communication|B.E.|2020|2024|2020-2024|Cybersecurity Analyst|PayPal|Product Development|Coimbatore|India|Cybersecurity, JavaScript, Python, Figma|Cloud Computing, Software Development|No||||No||No||Pending Verification|Yes|Limited|alumni079@example.com
AL080|Gokul Nair|Civil|B.Tech|2013|2017|2013-2017|AI Engineer|Accenture|Banking & Finance|Hyderabad|India|Node.js, Cybersecurity, Machine Learning, TensorFlow, Kubernetes, SQL|Data Science, Software Development|No||||No||Yes|Software Development|Verified|Yes|Visible to MSGI members|alumni080@example.com
AL081|Gokul S|Information Technology|B.E.|2011|2015|2011-2015|Data Scientist|Microsoft|E-commerce|Hyderabad|India|Java, Docker, Data Analytics, Cybersecurity, Kubernetes, Linux|Cybersecurity, Product Management|No||||No||No||Pending Verification|Yes|Limited|alumni081@example.com
AL082|Aditya R|Computer Science|B.E.|2006|2010|2006-2010|Data Scientist|Cognizant|E-commerce|Chennai|India|Azure, Python, CSS, Machine Learning, HTML|Cloud Computing, Higher Studies|Completed|M.S.|NUS|Canada|No||No||Pending Verification|Yes|Visible to MSGI members|alumni082@example.com
AL083|Vikram Menon|AI & Data Science|B.E.|2013|2017|2013-2017|UI/UX Designer|Zoho|E-commerce|Mumbai|India|Machine Learning, Spring Boot, Node.js|Cloud Computing, Cybersecurity|No||||No||Yes|Cybersecurity|Pending Verification|No|Limited|alumni083@example.com
AL084|Janani Sharma|Mechanical|B.Tech|2019|2023|2019-2023|Cloud Engineer|Freshworks|Product Development|Coimbatore|India|Deep Learning, Java, React, Spring Boot|Product Management, UI/UX|No||||No||No||Pending Verification|No|Limited|alumni084@example.com
AL085|Suresh Menon|Computer Science|B.Tech|2006|2010|2006-2010|AI Engineer|Freshworks|Manufacturing|Bengaluru|India|HTML, Power BI, CSS, Data Analytics, SQL|Higher Studies, Cloud Computing|No||||No||No||Verified|No|Limited|alumni085@example.com
AL086|Lakshmi Nair|Civil|B.Tech|2008|2012|2008-2012|Network Engineer|IBM|Information Technology|Toronto|Canada|CSS, Java, Spring Boot, Deep Learning|AI/ML, Software Development|Completed|M.Tech|University of Manchester|India|No||No||Pending Verification|No|Limited|alumni086@example.com
AL087|Naveen G|Electrical & Electronics|B.E.|2019|2023|2019-2023|Software Engineer|PayPal|Banking & Finance|Dubai|UAE|Node.js, Machine Learning, Power BI|Software Development, Higher Studies|No||||No||No||Verified|Yes|Visible to MSGI members|alumni087@example.com
AL088|Arun P|AI & Data Science|B.Tech|2021|2025|2021-2025|Business Analyst|Adobe|Banking & Finance|San Francisco|USA|HTML, Figma, AWS|UI/UX, Entrepreneurship|Completed|M.E.|BITS Pilani|USA|Yes|SkillBridge Labs|No||Pending Verification|Yes|Limited|alumni088@example.com
AL089|Meera Reddy|Electronics & Communication|B.Tech|2021|2025|2021-2025|Cybersecurity Analyst|Deloitte|Information Technology|Toronto|Canada|CSS, Python, Node.js, Docker, JavaScript|Entrepreneurship, Cybersecurity|No||||Yes|NovaLearn Systems|No||Pending Verification|Yes|Limited|alumni089@example.com
AL090|Karthik V|Information Technology|B.E.|2007|2011|2007-2011|AI Engineer|Capgemini|Education Technology|Coimbatore|India|Java, CSS, Data Analytics, Machine Learning, Node.js|Software Development, Cloud Computing|No||||No||No||Pending Verification|No|Visible to MSGI members|alumni090@example.com
AL091|Vikram P|Computer Science|B.Tech|2015|2019|2015-2019|Cybersecurity Analyst|Infosys|Consulting|London|United Kingdom|Spring Boot, Cybersecurity, Machine Learning, C++, HTML|Cybersecurity, AI/ML|Completed|M.Sc.|Anna University|Singapore|Yes|CampusConnect Tech|Yes|Entrepreneurship|Verified|Yes|Limited|alumni091@example.com
AL092|Aditya Sharma|Electrical & Electronics|B.Tech|2009|2013|2009-2013|QA Engineer|Atlassian|Healthcare Technology|Chennai|India|Power BI, CSS, AWS, Git|Product Management, Data Science|Pursuing|M.Sc.|University of Manchester|Singapore|Yes|CampusConnect Tech|Yes|Cybersecurity|Verified|No|Limited|alumni092@example.com
AL093|Varsha Kumar|Electronics & Communication|B.E.|2006|2010|2006-2010|Software Engineer|ServiceNow|Manufacturing|London|United Kingdom|Networking, Machine Learning, Azure, React, Power BI, Python|Data Science, AI/ML|No||||No||No||Verified|No|Limited|alumni093@example.com
AL094|Naveen P|Civil|B.E.|2019|2023|2019-2023|UI/UX Designer|ServiceNow|Banking & Finance|Dubai|UAE|Linux, Deep Learning, Node.js, Azure, React|Entrepreneurship, Cybersecurity|No||||No||No||Verified|No|Visible to MSGI members|alumni094@example.com
AL095|Dinesh Nair|Computer Science|B.E.|2007|2011|2007-2011|Data Scientist|PayPal|Telecommunications|Pune|India|Node.js, Linux, Figma, HTML|Entrepreneurship, Cybersecurity|No||||No||No||Verified|No|Visible to MSGI members|alumni095@example.com
AL096|Rahul Prasad|Electronics & Communication|B.Tech|2009|2013|2009-2013|Data Scientist|Cognizant|Product Development|Toronto|Canada|TensorFlow, Kubernetes, Linux, Node.js|Higher Studies, Cloud Computing|No||||No||No||Verified|No|Limited|alumni096@example.com
AL097|Bala Krishnan|Information Technology|B.E.|2021|2025|2021-2025|Business Analyst|Wipro|Cybersecurity|Bengaluru|India|SQL, Power BI, Node.js, JavaScript, AWS|AI/ML, Entrepreneurship|No||||No||No||Pending Verification|Yes|Limited|alumni097@example.com
AL098|Madhan B|Computer Science|B.E.|2020|2024|2020-2024|DevOps Engineer|Oracle|Education Technology|Toronto|Canada|React, C++, AWS, HTML, Git|Product Management, AI/ML|No||||No||No||Verified|No|Visible to MSGI members|alumni098@example.com
AL099|Dinesh Krishnan|Computer Science|B.E.|2021|2025|2021-2025|Data Analyst|Amazon|Manufacturing|Bengaluru|India|Azure, TensorFlow, CSS, Networking, Machine Learning|Higher Studies, Entrepreneurship|Completed|Ph.D.|BITS Pilani|Canada|Yes|SkillBridge Labs|No||Verified|Yes|Visible to MSGI members|alumni099@example.com
AL100|Keerthana B|Information Technology|B.Tech|2011|2015|2011-2015|Cybersecurity Analyst|TCS|Consulting|Hyderabad|India|Figma, TensorFlow, Azure, Cybersecurity|UI/UX, Cybersecurity|Pursuing|M.Tech|Anna University|Singapore|No||Yes|Cybersecurity|Pending Verification|No|Visible to MSGI members|alumni100@example.com
AL101|Meera Reddy|Computer Science|B.E.|2010|2014|2010-2014|Project Manager|Cisco|Cybersecurity|Toronto|Canada|Deep Learning, Docker, Git|Cybersecurity, Data Science|Pursuing|M.E.|NUS|Canada|No||No||Pending Verification|No|Visible to MSGI members|alumni101@example.com
AL102|Lakshmi Iyer|Computer Science|B.Tech|2010|2014|2010-2014|Full Stack Developer|PayPal|Product Development|Pune|India|Cybersecurity, Azure, Data Analytics, Linux|Higher Studies, Data Science|No||||Yes|SkillBridge Labs|No||Pending Verification|Yes|Limited|alumni102@example.com
AL103|Ananya Menon|Information Technology|B.E.|2014|2018|2014-2018|Business Analyst|Infosys|Telecommunications|Bengaluru|India|SQL, Kubernetes, Linux, C++, Data Analytics, Spring Boot|Higher Studies, Cloud Computing|Completed|M.Sc.|Anna University|Canada|No||No||Pending Verification|Yes|Limited|alumni103@example.com
AL104|Rahul S|Computer Science|B.Tech|2008|2012|2008-2012|Cybersecurity Analyst|Amazon|Education Technology|Mumbai|India|Git, Python, Linux|Higher Studies, Data Science|No||||No||Yes|Data Science|Verified|Yes|Limited|alumni104@example.com
AL105|Ajay P|Electronics & Communication|B.Tech|2015|2019|2015-2019|Data Scientist|Amazon|Banking & Finance|Mumbai|India|Cybersecurity, TensorFlow, Java|Product Management, UI/UX|No||||No||Yes|Data Science|Verified|Yes|Visible to MSGI members|alumni105@example.com
AL106|Divya Reddy|Electronics & Communication|B.E.|2007|2011|2007-2011|Cloud Engineer|Adobe|E-commerce|San Francisco|USA|Data Analytics, Cybersecurity, React, SQL, HTML, Java|Entrepreneurship, Data Science|No||||No||No||Verified|No|Visible to MSGI members|alumni106@example.com
AL107|Ananya G|AI & Data Science|B.E.|2008|2012|2008-2012|Software Engineer|TCS|Product Development|Chennai|India|Azure, TensorFlow, Python, Kubernetes, Data Analytics|Product Management, Higher Studies|No||||No||No||Verified|Yes|Visible to MSGI members|alumni107@example.com
AL108|Suresh Krishnan|Civil|B.Tech|2013|2017|2013-2017|Cybersecurity Analyst|Oracle|Banking & Finance|Bengaluru|India|Machine Learning, Docker, Deep Learning|UI/UX, Cloud Computing|Completed|M.E.|IISc Bengaluru|Canada|No||No||Verified|Yes|Limited|alumni108@example.com
AL109|Meera S|AI & Data Science|B.E.|2011|2015|2011-2015|Project Manager|Cognizant|Education Technology|Bengaluru|India|Power BI, Spring Boot, SQL, Deep Learning, C++, Networking|AI/ML, Cloud Computing|Completed|Ph.D.|IIT Madras|Canada|No||No||Verified|Yes|Visible to MSGI members|alumni109@example.com
AL110|Aditya Menon|Computer Science|B.Tech|2007|2011|2007-2011|AI Engineer|Amazon|Information Technology|Bengaluru|India|Kubernetes, AWS, Git|Entrepreneurship, UI/UX|No||||No||Yes|Higher Studies|Pending Verification|No|Visible to MSGI members|alumni110@example.com
AL111|Pavithra R|Electronics & Communication|B.Tech|2010|2014|2010-2014|Product Analyst|Wipro|Healthcare Technology|Delhi|India|Machine Learning, Cybersecurity, C++, Azure|Software Development, Cloud Computing|No||||No||Yes|AI/ML|Pending Verification|Yes|Visible to MSGI members|alumni111@example.com
AL112|Swetha Reddy|AI & Data Science|B.Tech|2018|2022|2018-2022|UI/UX Designer|Cisco|Manufacturing|Bengaluru|India|Networking, Data Analytics, Power BI, Git, Spring Boot|UI/UX, Higher Studies|No||||No||No||Verified|Yes|Limited|alumni112@example.com
AL113|Ajay B|Computer Science|B.Tech|2011|2015|2011-2015|AI Engineer|Microsoft|Information Technology|Dubai|UAE|Cybersecurity, Power BI, HTML, React, AWS|Entrepreneurship, UI/UX|No||||No||Yes|Cloud Computing|Pending Verification|No|Limited|alumni113@example.com
AL114|Rohit Rajan|Civil|B.Tech|2020|2024|2020-2024|Project Manager|Cognizant|Healthcare Technology|San Francisco|USA|Figma, CSS, Kubernetes, Deep Learning, Python|Data Science, Cloud Computing|No||||No||Yes|Higher Studies|Verified|Yes|Limited|alumni114@example.com
AL115|Naveen V|Civil|B.Tech|2015|2019|2015-2019|AI Engineer|Deloitte|Education Technology|Pune|India|React, Azure, Python, CSS|Higher Studies, Product Management|No||||No||No||Pending Verification|No|Limited|alumni115@example.com
AL116|Pavithra Iyer|Information Technology|B.E.|2012|2016|2012-2016|Data Scientist|PayPal|Manufacturing|Pune|India|Spring Boot, AWS, JavaScript, Node.js|Entrepreneurship, AI/ML|No||||No||No||Pending Verification|Yes|Limited|alumni116@example.com
AL117|Divya V|AI & Data Science|B.E.|2020|2024|2020-2024|Project Manager|Microsoft|Information Technology|Delhi|India|Linux, Node.js, TensorFlow|Product Management, AI/ML|Pursuing|M.Sc.|University of Toronto|Canada|No||No||Pending Verification|Yes|Visible to MSGI members|alumni117@example.com
AL118|Rohit Kumar|AI & Data Science|B.E.|2007|2011|2007-2011|Project Manager|Deloitte|Consulting|London|United Kingdom|CSS, Java, React, Networking, Python, SQL|AI/ML, Higher Studies|No||||Yes|DataNest Analytics|Yes|Cybersecurity|Verified|Yes|Limited|alumni118@example.com
AL119|Bala Menon|Information Technology|B.E.|2019|2023|2019-2023|Software Engineer|Adobe|Manufacturing|Toronto|Canada|Kubernetes, AWS, HTML, Python, Node.js|Entrepreneurship, Product Management|Completed|MBA|NUS|Canada|No||Yes|Data Science|Verified|Yes|Limited|alumni119@example.com
AL120|Lakshmi S|Computer Science|B.E.|2021|2025|2021-2025|DevOps Engineer|TCS|Telecommunications|Dubai|UAE|TensorFlow, HTML, Data Analytics, Power BI|Cybersecurity, Entrepreneurship|No||||No||No||Verified|Yes|Limited|alumni120@example.com
AL121|Rohit M|AI & Data Science|B.E.|2020|2024|2020-2024|Full Stack Developer|Freshworks|Banking & Finance|Toronto|Canada|C++, SQL, Machine Learning, Networking, Figma, Python|Entrepreneurship, AI/ML|No||||No||No||Pending Verification|Yes|Limited|alumni121@example.com
AL122|Ajay Krishnan|AI & Data Science|B.Tech|2008|2012|2008-2012|Project Manager|TCS|Telecommunications|London|United Kingdom|Networking, Azure, Docker, Git, Deep Learning|Cybersecurity, Entrepreneurship|Pursuing|M.E.|University of Manchester|Singapore|No||No||Verified|Yes|Limited|alumni122@example.com
AL123|Gokul B|Computer Science|B.Tech|2021|2025|2021-2025|DevOps Engineer|Deloitte|Manufacturing|Dubai|UAE|Java, Networking, JavaScript, React|Product Management, Entrepreneurship|No||||No||No||Pending Verification|No|Visible to MSGI members|alumni123@example.com
AL124|Keerthana Reddy|AI & Data Science|B.Tech|2006|2010|2006-2010|Product Analyst|Amazon|Information Technology|Dubai|UAE|Machine Learning, Kubernetes, Node.js|Cybersecurity, Data Science|Completed|MBA|IIT Madras|India|No||No||Verified|Yes|Visible to MSGI members|alumni124@example.com
AL125|Meera Kumar|AI & Data Science|B.Tech|2013|2017|2013-2017|Data Scientist|Cisco|Manufacturing|Singapore|Singapore|CSS, Java, Cybersecurity, Docker|Software Development, UI/UX|No||||No||Yes|UI/UX|Pending Verification|Yes|Visible to MSGI members|alumni125@example.com
AL126|Suresh Prasad|Civil|B.E.|2008|2012|2008-2012|UI/UX Designer|IBM|Information Technology|Bengaluru|India|Power BI, Node.js, Java|Higher Studies, Cloud Computing|No||||No||No||Pending Verification|No|Limited|alumni126@example.com
AL127|Vikram R|Information Technology|B.Tech|2008|2012|2008-2012|Full Stack Developer|Accenture|E-commerce|Hyderabad|India|Power BI, AWS, Node.js, CSS, HTML|Product Management, Higher Studies|No||||No||Yes|Product Management|Pending Verification|No|Visible to MSGI members|alumni127@example.com
AL128|Ajay R|Information Technology|B.E.|2017|2021|2017-2021|AI Engineer|Cisco|Consulting|San Francisco|USA|Docker, JavaScript, Spring Boot|UI/UX, Product Management|Completed|M.Sc.|IIT Madras|Canada|No||Yes|Entrepreneurship|Verified|No|Limited|alumni128@example.com
AL129|Nithya Prasad|AI & Data Science|B.Tech|2011|2015|2011-2015|Project Manager|Cisco|E-commerce|Dubai|UAE|Docker, Python, Figma, TensorFlow|AI/ML, Higher Studies|Completed|M.Sc.|IISc Bengaluru|Singapore|No||Yes|Cybersecurity|Pending Verification|No|Limited|alumni129@example.com
AL130|Harini Rajan|Computer Science|B.E.|2010|2014|2010-2014|Project Manager|Atlassian|Product Development|Chennai|India|Deep Learning, Power BI, Python, Java|Data Science, Cybersecurity|Completed|M.E.|BITS Pilani|Canada|No||No||Verified|No|Limited|alumni130@example.com
AL131|Divya Menon|AI & Data Science|B.Tech|2017|2021|2017-2021|QA Engineer|Atlassian|Education Technology|Coimbatore|India|Data Analytics, HTML, Git, Node.js, React|Entrepreneurship, Cybersecurity|Pursuing|M.E.|University of Toronto|India|No||No||Pending Verification|No|Limited|alumni131@example.com
AL132|Pavithra Nair|Electronics & Communication|B.E.|2006|2010|2006-2010|Cybersecurity Analyst|Microsoft|Healthcare Technology|Delhi|India|JavaScript, Azure, Power BI, Cybersecurity, TensorFlow|AI/ML, UI/UX|Completed|M.S.|NUS|India|No||Yes|Data Science|Verified|No|Limited|alumni132@example.com
AL133|Aishwarya G|Information Technology|B.E.|2015|2019|2015-2019|DevOps Engineer|Microsoft|E-commerce|Bengaluru|India|Power BI, JavaScript, Docker, Node.js, Data Analytics, Figma|Software Development, Cloud Computing|No||||No||No||Verified|Yes|Visible to MSGI members|alumni133@example.com
AL134|Varsha Reddy|AI & Data Science|B.Tech|2016|2020|2016-2020|QA Engineer|Microsoft|Banking & Finance|Dubai|UAE|Figma, Data Analytics, CSS, Docker|Data Science, Software Development|Pursuing|M.Tech|IIT Madras|Singapore|No||Yes|Product Management|Pending Verification|No|Visible to MSGI members|alumni134@example.com
AL135|Vikram Krishnan|Mechanical|B.E.|2009|2013|2009-2013|Project Manager|Wipro|Banking & Finance|Mumbai|India|AWS, Docker, Power BI|Higher Studies, UI/UX|No||||No||No||Pending Verification|No|Limited|alumni135@example.com
AL136|Rohit P|AI & Data Science|B.E.|2009|2013|2009-2013|Cybersecurity Analyst|Google|Telecommunications|Delhi|India|Machine Learning, Figma, Power BI|AI/ML, Cybersecurity|No||||No||No||Verified|Yes|Visible to MSGI members|alumni136@example.com
AL137|Lakshmi S|Electronics & Communication|B.E.|2013|2017|2013-2017|AI Engineer|HCLTech|Product Development|Toronto|Canada|Spring Boot, Azure, Kubernetes, SQL|UI/UX, Entrepreneurship|No||||No||No||Pending Verification|Yes|Limited|alumni137@example.com
AL138|Arun G|Electrical & Electronics|B.E.|2014|2018|2014-2018|Cloud Engineer|Capgemini|E-commerce|Bengaluru|India|Linux, Power BI, TensorFlow|Software Development, Cloud Computing|No||||No||No||Verified|No|Visible to MSGI members|alumni138@example.com
AL139|Meera Krishnan|Civil|B.Tech|2018|2022|2018-2022|Business Analyst|Capgemini|Product Development|Coimbatore|India|Deep Learning, SQL, Cybersecurity, Python, AWS|Product Management, Software Development|No||||No||No||Verified|Yes|Limited|alumni139@example.com
AL140|Ananya Prasad|Civil|B.E.|2010|2014|2010-2014|UI/UX Designer|Capgemini|Telecommunications|London|United Kingdom|Machine Learning, Node.js, Spring Boot|Higher Studies, AI/ML|No||||No||Yes|Cloud Computing|Verified|No|Visible to MSGI members|alumni140@example.com
AL141|Arun Krishnan|AI & Data Science|B.Tech|2017|2021|2017-2021|AI Engineer|Amazon|Healthcare Technology|Delhi|India|Node.js, Spring Boot, CSS, AWS, Power BI, Python|Cloud Computing, Cybersecurity|No||||No||Yes|Cybersecurity|Pending Verification|No|Limited|alumni141@example.com
AL142|Naveen Prasad|Civil|B.Tech|2013|2017|2013-2017|Full Stack Developer|TCS|Telecommunications|London|United Kingdom|SQL, Python, C++, Kubernetes|Product Management, Data Science|Completed|Ph.D.|NUS|USA|No||Yes|Entrepreneurship|Verified|No|Visible to MSGI members|alumni142@example.com
AL143|Gokul Kumar|Computer Science|B.E.|2018|2022|2018-2022|Full Stack Developer|Google|Information Technology|San Francisco|USA|C++, Deep Learning, Spring Boot|AI/ML, Software Development|Pursuing|Ph.D.|University of Toronto|USA|No||No||Pending Verification|Yes|Limited|alumni143@example.com
AL144|Ishwarya S|AI & Data Science|B.Tech|2018|2022|2018-2022|QA Engineer|Cognizant|Product Development|London|United Kingdom|Kubernetes, Deep Learning, Java, CSS, Node.js|UI/UX, Cloud Computing|No||||No||No||Pending Verification|No|Visible to MSGI members|alumni144@example.com
AL145|Ishwarya P|AI & Data Science|B.E.|2007|2011|2007-2011|Product Analyst|HCLTech|Consulting|Dubai|UAE|Networking, SQL, Docker, Kubernetes, Machine Learning, HTML|Cloud Computing, Data Science|Pursuing|M.Tech|Anna University|USA|No||No||Verified|No|Visible to MSGI members|alumni145@example.com
AL146|Praveen B|Civil|B.E.|2008|2012|2008-2012|Full Stack Developer|Amazon|Telecommunications|Chennai|India|SQL, Figma, Azure|UI/UX, Product Management|No||||No||No||Verified|No|Visible to MSGI members|alumni146@example.com
AL147|Keerthana Kumar|Computer Science|B.E.|2021|2025|2021-2025|Software Engineer|Microsoft|Cybersecurity|Bengaluru|India|SQL, HTML, Azure, Power BI|Cybersecurity, Product Management|No||||No||No||Pending Verification|Yes|Limited|alumni147@example.com
AL148|Sanjay V|Electrical & Electronics|B.E.|2010|2014|2010-2014|Business Analyst|Accenture|E-commerce|San Francisco|USA|React, Data Analytics, TensorFlow|Cybersecurity, Cloud Computing|Pursuing|M.Sc.|IIT Madras|Canada|Yes|CampusConnect Tech|No||Verified|Yes|Visible to MSGI members|alumni148@example.com
AL149|Ramesh Menon|Electronics & Communication|B.Tech|2017|2021|2017-2021|Network Engineer|Zoho|Healthcare Technology|Hyderabad|India|C++, Java, Docker, Kubernetes|Product Management, Cybersecurity|No||||No||Yes|Cloud Computing|Pending Verification|No|Visible to MSGI members|alumni149@example.com
AL150|Arun B|Civil|B.Tech|2006|2010|2006-2010|Full Stack Developer|TCS|Product Development|Bengaluru|India|Kubernetes, Azure, Cybersecurity, HTML|AI/ML, Cybersecurity|No||||No||No||Verified|Yes|Visible to MSGI members|alumni150@example.com
`.trim();

export const SOP_ALUMNI_RAW: SopAlumniRow[] = ALUMNI_TABLE.split('\n').map((line) => {
  const cols = line.split('|');
  return {
    alumniId: cols[0],
    fullName: cols[1],
    department: cols[2],
    degree: cols[3],
    admissionYear: Number(cols[4]),
    passingYear: Number(cols[5]),
    batch: cols[6],
    currentDesignation: cols[7],
    company: cols[8],
    industryDomain: cols[9],
    workCity: cols[10],
    workCountry: cols[11],
    skills: cols[12].split(',').map((s) => s.trim()).filter(Boolean),
    careerInterests: cols[13].split(',').map((s) => s.trim()).filter(Boolean),
    higherStudiesStatus: cols[14] as SopAlumniRow['higherStudiesStatus'],
    higherStudiesDegree: cols[15] || undefined,
    higherStudiesInstitution: cols[16] || undefined,
    higherStudiesCountry: cols[17] || undefined,
    entrepreneurStatus: cols[18] as SopAlumniRow['entrepreneurStatus'],
    startupName: cols[19] || undefined,
    mentorshipAvailable: cols[20] as SopAlumniRow['mentorshipAvailable'],
    mentorshipDomain: cols[21] || undefined,
    verificationStatus: cols[22] as SopAlumniRow['verificationStatus'],
    dataSharingConsent: cols[23] as SopAlumniRow['dataSharingConsent'],
    profileVisibility: cols[24] as SopAlumniRow['profileVisibility'],
    demoEmail: cols[25],
  };
});

const STAFF_TABLE = `
ST001|Rohit Iyer|Computer Science|Professor|CSS, Azure, Spring Boot|staff001@example.com|MSGI Campus, Chennai|No
ST002|Manoj M|Information Technology|Assistant Professor|Python, Figma, JavaScript|staff002@example.com|MSGI Campus, Chennai|Yes
ST003|Aditya Rajan|Information Technology|Head of Department|Docker, AWS, Deep Learning|staff003@example.com|MSGI Campus, Chennai|Yes
ST004|Harini G|Mechanical|Placement Coordinator|Networking, Power BI, Machine Learning|staff004@example.com|MSGI Campus, Chennai|No
ST005|Janani Menon|Electrical & Electronics|Professor|Networking, Node.js, Linux|staff005@example.com|MSGI Campus, Chennai|No
ST006|Harini V|Mechanical|Placement Coordinator|Python, TensorFlow, Spring Boot|staff006@example.com|MSGI Campus, Chennai|Yes
ST007|Lakshmi Rajan|Electronics & Communication|Associate Professor|Azure, HTML, Cybersecurity|staff007@example.com|MSGI Campus, Chennai|Yes
ST008|Pavithra S|Mechanical|Assistant Professor|AWS, Azure, TensorFlow|staff008@example.com|MSGI Campus, Chennai|No
ST009|Naveen Reddy|Information Technology|Training Officer|JavaScript, Git, Node.js|staff009@example.com|MSGI Campus, Chennai|Yes
ST010|Manoj R|Electronics & Communication|Assistant Professor|Machine Learning, HTML, SQL|staff010@example.com|MSGI Campus, Chennai|No
ST011|Lakshmi Reddy|AI & Data Science|Assistant Professor|Azure, Git, HTML|staff011@example.com|MSGI Campus, Chennai|Yes
ST012|Vikram Iyer|Electrical & Electronics|Head of Department|C++, CSS, HTML|staff012@example.com|MSGI Campus, Chennai|No
ST013|Harini Reddy|Mechanical|Professor|AWS, Cybersecurity, Java|staff013@example.com|MSGI Campus, Chennai|No
ST014|Aditya Nair|Electrical & Electronics|Professor|Figma, C++, Python|staff014@example.com|MSGI Campus, Chennai|Yes
ST015|Sanjay G|Computer Science|Assistant Professor|TensorFlow, Machine Learning, Networking|staff015@example.com|MSGI Campus, Chennai|No
ST016|Ananya Prasad|Mechanical|Training Officer|SQL, HTML, Kubernetes|staff016@example.com|MSGI Campus, Chennai|No
ST017|Ramesh Nair|Electronics & Communication|Professor|HTML, Deep Learning, Figma|staff017@example.com|MSGI Campus, Chennai|Yes
ST018|Ajay V|Mechanical|Training Officer|Azure, Docker, CSS|staff018@example.com|MSGI Campus, Chennai|Yes
ST019|Priya Rajan|Electronics & Communication|Professor|SQL, Cybersecurity, C++|staff019@example.com|MSGI Campus, Chennai|No
ST020|Rohit S|Mechanical|Head of Department|Power BI, Linux, Kubernetes|staff020@example.com|MSGI Campus, Chennai|No
ST021|Naveen Nair|Information Technology|Associate Professor|TensorFlow, Data Analytics, Python|staff021@example.com|MSGI Campus, Chennai|Yes
ST022|Kavya R|Electronics & Communication|Assistant Professor|Java, Azure, Deep Learning|staff022@example.com|MSGI Campus, Chennai|Yes
ST023|Ishwarya Rajan|AI & Data Science|Head of Department|Docker, C++, Java|staff023@example.com|MSGI Campus, Chennai|Yes
ST024|Sneha Nair|Civil|Head of Department|Git, Linux, Spring Boot|staff024@example.com|MSGI Campus, Chennai|Yes
ST025|Rohit Nair|Information Technology|Associate Professor|HTML, Spring Boot, Deep Learning|staff025@example.com|MSGI Campus, Chennai|No
ST026|Aditya G|Electrical & Electronics|Assistant Professor|Power BI, HTML, C++|staff026@example.com|MSGI Campus, Chennai|No
ST027|Deepa R|AI & Data Science|Training Officer|Deep Learning, Kubernetes, Power BI|staff027@example.com|MSGI Campus, Chennai|Yes
ST028|Keerthana Iyer|Electronics & Communication|Training Officer|Deep Learning, Linux, JavaScript|staff028@example.com|MSGI Campus, Chennai|Yes
ST029|Bala P|Electronics & Communication|Assistant Professor|CSS, Docker, Kubernetes|staff029@example.com|MSGI Campus, Chennai|Yes
ST030|Vikram Sharma|Electronics & Communication|Associate Professor|Figma, CSS, TensorFlow|staff030@example.com|MSGI Campus, Chennai|Yes
`.trim();

export const SOP_STAFF_RAW: SopStaffRow[] = STAFF_TABLE.split('\n').map((line) => {
  const cols = line.split('|');
  return {
    staffId: cols[0],
    fullName: cols[1],
    department: cols[2],
    designation: cols[3],
    specialization: cols[4].split(',').map((s) => s.trim()).filter(Boolean),
    demoEmail: cols[5],
    officeLocation: cols[6],
    availableForGuidance: cols[7] as SopStaffRow['availableForGuidance'],
  };
});

const MENTORS_TABLE = `
ME001|Aditya Rajan|Faculty Mentor|AI & Data Science|Network Engineer|Google|7|Power BI, C++, React, Java|Weekends|Both|mentor001@example.com
ME002|Sneha M|Faculty Mentor|Civil|Business Analyst|Freshworks|16|JavaScript, Power BI, Networking, Kubernetes|By appointment|Both|mentor002@example.com
ME003|Karthik Prasad|Alumni Mentor|Mechanical|DevOps Engineer|TCS|11|Python, Cybersecurity, Networking, React|By appointment|On campus|mentor003@example.com
ME004|Gokul S|Alumni Mentor|Electronics & Communication|Data Analyst|Google|11|Kubernetes, Spring Boot, HTML, Azure|Weekends|Both|mentor004@example.com
ME005|Suresh Prasad|Alumni Mentor|Civil|Business Analyst|Capgemini|20|Power BI, Machine Learning, Figma, Cybersecurity|Weekends|On campus|mentor005@example.com
ME006|Gokul Rajan|Faculty Mentor|Electrical & Electronics|Business Analyst|IBM|15|Cybersecurity, Java, SQL, Docker|Weekends|Both|mentor006@example.com
ME007|Pavithra Menon|Faculty Mentor|AI & Data Science|QA Engineer|Adobe|19|AWS, Java, Deep Learning, Kubernetes|Weekends|Online|mentor007@example.com
ME008|Bala Rajan|Alumni Mentor|Mechanical|Cloud Engineer|Cisco|18|AWS, C++, Docker, Deep Learning|Weekends|Both|mentor008@example.com
ME009|Sneha V|Faculty Mentor|Computer Science|Full Stack Developer|Zoho|13|Kubernetes, JavaScript, Figma, Node.js|Weekends|Both|mentor009@example.com
ME010|Ramesh Reddy|Faculty Mentor|Civil|AI Engineer|TCS|10|AWS, TensorFlow, C++, React|Weekday evenings|On campus|mentor010@example.com
ME011|Meera M|Alumni Mentor|AI & Data Science|Data Scientist|Zoho|10|Power BI, Python, CSS, Docker|By appointment|On campus|mentor011@example.com
ME012|Aditya R|Faculty Mentor|Civil|Cloud Engineer|Wipro|10|AWS, Kubernetes, Git, Cybersecurity|Weekday evenings|Online|mentor012@example.com
ME013|Ananya R|Alumni Mentor|Computer Science|QA Engineer|Google|15|Figma, SQL, Spring Boot, Power BI|By appointment|Both|mentor013@example.com
ME014|Keerthana Rajan|Alumni Mentor|Electronics & Communication|DevOps Engineer|Capgemini|6|Machine Learning, Cybersecurity, Java, JavaScript|Weekday evenings|Online|mentor014@example.com
ME015|Madhan Iyer|Faculty Mentor|AI & Data Science|UI/UX Designer|Cisco|3|Kubernetes, Power BI, JavaScript, Linux|Weekends|Online|mentor015@example.com
ME016|Aishwarya Kumar|Faculty Mentor|Mechanical|Product Analyst|Accenture|20|Docker, TensorFlow, Cybersecurity, Spring Boot|Weekends|Online|mentor016@example.com
ME017|Lakshmi Nair|Alumni Mentor|Information Technology|AI Engineer|HCLTech|15|Docker, CSS, React, Kubernetes|Weekday evenings|Both|mentor017@example.com
ME018|Ishwarya V|Faculty Mentor|Electronics & Communication|DevOps Engineer|Google|4|Java, Git, Kubernetes, Node.js|Weekday evenings|Both|mentor018@example.com
ME019|Karthik R|Alumni Mentor|AI & Data Science|DevOps Engineer|Microsoft|17|Java, JavaScript, Python, Networking|Weekday evenings|Online|mentor019@example.com
ME020|Sneha Iyer|Faculty Mentor|Civil|Product Analyst|Deloitte|18|Azure, Node.js, Kubernetes, SQL|Weekends|On campus|mentor020@example.com
ME021|Vikram M|Faculty Mentor|Civil|Business Analyst|Infosys|7|TensorFlow, C++, Git, Linux|By appointment|Online|mentor021@example.com
ME022|Vikram R|Faculty Mentor|Electrical & Electronics|UI/UX Designer|Accenture|16|Data Analytics, Git, Linux, Spring Boot|By appointment|Online|mentor022@example.com
ME023|Sneha Rajan|Alumni Mentor|Electrical & Electronics|Cloud Engineer|HCLTech|2|Cybersecurity, Node.js, Spring Boot, TensorFlow|By appointment|Both|mentor023@example.com
ME024|Naveen Prasad|Faculty Mentor|Electrical & Electronics|Network Engineer|Adobe|17|SQL, Python, Figma, HTML|Weekday evenings|On campus|mentor024@example.com
ME025|Meera V|Alumni Mentor|Electronics & Communication|QA Engineer|Accenture|13|Node.js, Networking, Linux, SQL|Weekday evenings|On campus|mentor025@example.com
ME026|Kavya P|Faculty Mentor|Information Technology|Data Scientist|Atlassian|17|C++, HTML, Data Analytics, Power BI|Weekends|On campus|mentor026@example.com
ME027|Ishwarya Rajan|Alumni Mentor|Electronics & Communication|Cloud Engineer|Google|7|Linux, Python, Node.js, Java|By appointment|On campus|mentor027@example.com
ME028|Aishwarya Sharma|Alumni Mentor|Mechanical|UI/UX Designer|Wipro|4|Linux, React, Java, JavaScript|Weekday evenings|Online|mentor028@example.com
ME029|Praveen Iyer|Faculty Mentor|Electrical & Electronics|UI/UX Designer|Zoho|14|Deep Learning, C++, Networking, Spring Boot|Weekends|Both|mentor029@example.com
ME030|Rohit Nair|Alumni Mentor|AI & Data Science|Product Analyst|Cognizant|11|C++, Machine Learning, Docker, Cybersecurity|By appointment|On campus|mentor030@example.com
`.trim();

export const SOP_MENTORS_RAW: SopMentorRow[] = MENTORS_TABLE.split('\n').map((line) => {
  const cols = line.split('|');
  return {
    mentorId: cols[0],
    mentorName: cols[1],
    mentorType: cols[2] as SopMentorRow['mentorType'],
    department: cols[3],
    currentDesignation: cols[4],
    company: cols[5],
    experienceYears: Number(cols[6]),
    expertise: cols[7].split(',').map((s) => s.trim()).filter(Boolean),
    availability: cols[8],
    preferredMode: cols[9] as SopMentorRow['preferredMode'],
    demoEmail: cols[10],
  };
});

const OPPORTUNITIES_TABLE = `
OP001|AI/ML Research Intern|Internship|HCLTech|QA Engineer|IT; AI & Data Science|Data Analytics, Kubernetes, Power BI|2024–2028 batches|Singapore|Hybrid|AL142|2027-09-22|https://example.com/apply|Closed
OP002|Cybersecurity Internship|Freelance|Google|Product Analyst|IT; AI & Data Science|Cybersecurity, Spring Boot, Power BI|0–2 years|Chennai|Hybrid|AL029|2027-09-07|https://example.com/apply|Open
OP003|Frontend Developer Intern|Research|Wipro|UI/UX Designer|All departments|JavaScript, CSS, Networking|Final-year students|Hyderabad|Remote|AL041|2027-02-16|https://example.com/apply|Closing Soon
OP004|UI/UX Design Intern|Full-time Job|Amazon|AI Engineer|ECE; EEE|Power BI, Linux, TensorFlow|Final-year students|Mumbai|Hybrid|AL034|2027-03-27|https://example.com/apply|Closed
OP005|AI/ML Research Intern|Referral|Wipro|AI Engineer|IT; AI & Data Science|Deep Learning, Node.js, Spring Boot|Fresh graduates|Hyderabad|Hybrid|AL039|2027-11-22|https://example.com/apply|Closed
OP006|Software Engineering Internship|Freelance|Microsoft|AI Engineer|ECE; EEE|Git, C++, Docker|Fresh graduates|Toronto|Hybrid|AL005|2027-02-19|https://example.com/apply|Closed
OP007|DevOps Trainee|Referral|Accenture|Network Engineer|All departments|Power BI, Figma, JavaScript|2024–2028 batches|Delhi|On-site|AL014|2027-02-17|https://example.com/apply|Closed
OP008|UI/UX Design Intern|Research|HCLTech|AI Engineer|All departments|CSS, Power BI, Figma|2024–2028 batches|London|On-site|AL035|2027-10-12|https://example.com/apply|Open
OP009|UI/UX Design Intern|Freelance|IBM|Data Analyst|All departments|JavaScript, Data Analytics, Git|0–2 years|Singapore|Remote|AL099|2027-03-26|https://example.com/apply|Open
OP010|Data Analyst Internship|Research|Wipro|Network Engineer|IT; CSE|React, CSS, Machine Learning|Fresh graduates|Delhi|On-site|AL138|2027-10-06|https://example.com/apply|Closed
OP011|DevOps Trainee|Research|Google|Business Analyst|ECE; EEE|Linux, JavaScript, Spring Boot|Final-year students|Toronto|On-site|AL137|2027-12-09|https://example.com/apply|Open
OP012|Java Developer – Entry Level|Internship|ServiceNow|Network Engineer|IT; CSE|Machine Learning, HTML, Docker|0–2 years|Hyderabad|Remote|AL142|2027-10-06|https://example.com/apply|Closing Soon
OP013|Cybersecurity Internship|Full-time Job|Oracle|Network Engineer|IT; CSE|Networking, AWS, Cybersecurity|Final-year students|Singapore|Hybrid|AL017|2027-12-17|https://example.com/apply|Open
OP014|Frontend Developer Intern|Freelance|Deloitte|AI Engineer|All departments|Networking, Cybersecurity, Figma|0–2 years|London|Hybrid|AL043|2027-02-12|https://example.com/apply|Closing Soon
OP015|Java Developer – Entry Level|Internship|Wipro|DevOps Engineer|IT; AI & Data Science|Python, Linux, Azure|0–2 years|Dubai|Remote|AL136|2027-06-19|https://example.com/apply|Closing Soon
OP016|UI/UX Design Intern|Freelance|Atlassian|DevOps Engineer|All departments|JavaScript, Python, Java|2024–2028 batches|Singapore|On-site|AL017|2027-01-18|https://example.com/apply|Closing Soon
OP017|Data Analyst Internship|Research|Oracle|Business Analyst|All departments|Java, Machine Learning, Git|0–2 years|Chennai|On-site|AL117|2027-04-16|https://example.com/apply|Closing Soon
OP018|AI/ML Research Intern|Research|Adobe|Project Manager|IT; AI & Data Science|Azure, Java, CSS|Fresh graduates|Delhi|Hybrid|AL096|2027-06-04|https://example.com/apply|Open
OP019|AI/ML Research Intern|Referral|Wipro|Data Analyst|All departments|Java, Docker, AWS|0–2 years|San Francisco|On-site|AL092|2027-08-20|https://example.com/apply|Closed
OP020|Frontend Developer Intern|Freelance|Freshworks|Product Analyst|IT; CSE|Azure, SQL, Power BI|Fresh graduates|Coimbatore|Hybrid|AL143|2027-10-05|https://example.com/apply|Closed
OP021|Frontend Developer Intern|Freelance|Accenture|Cloud Engineer|IT; AI & Data Science|Cybersecurity, Linux, Figma|2024–2028 batches|Chennai|On-site|AL022|2027-08-15|https://example.com/apply|Open
OP022|Frontend Developer Intern|Referral|Amazon|DevOps Engineer|ECE; EEE|Git, Networking, SQL|2024–2028 batches|Coimbatore|Remote|AL069|2027-08-21|https://example.com/apply|Closed
OP023|Cloud Support Associate|Internship|Infosys|AI Engineer|IT; CSE|JavaScript, Python, Docker|2024–2028 batches|Hyderabad|On-site|AL059|2027-12-05|https://example.com/apply|Open
OP024|Data Analyst Internship|Research|Google|Data Analyst|IT; AI & Data Science|Networking, Data Analytics, Power BI|Final-year students|San Francisco|Remote|AL087|2027-07-25|https://example.com/apply|Closed
OP025|DevOps Trainee|Full-time Job|Zoho|Full Stack Developer|ECE; EEE|JavaScript, Deep Learning, Machine Learning|0–2 years|Bengaluru|On-site|AL037|2027-05-15|https://example.com/apply|Open
OP026|AI/ML Research Intern|Freelance|TCS|UI/UX Designer|All departments|Azure, Node.js, Git|Fresh graduates|Singapore|On-site|AL018|2027-05-17|https://example.com/apply|Closed
OP027|Cybersecurity Internship|Research|Oracle|Software Engineer|ECE; EEE|Networking, Azure, Python|2024–2028 batches|Bengaluru|On-site|AL015|2027-10-20|https://example.com/apply|Closed
OP028|Cloud Support Associate|Research|Infosys|Business Analyst|All departments|Docker, Linux, Azure|2024–2028 batches|Toronto|Hybrid|AL109|2027-05-24|https://example.com/apply|Open
OP029|Data Analyst Internship|Referral|Accenture|QA Engineer|IT; AI & Data Science|Git, TensorFlow, React|2024–2028 batches|Chennai|On-site|AL142|2027-04-11|https://example.com/apply|Closed
OP030|Graduate Trainee – IT|Internship|Adobe|Software Engineer|All departments|Java, Machine Learning, C++|2024–2028 batches|Delhi|Remote|AL137|2027-07-26|https://example.com/apply|Closed
OP031|Data Analyst Internship|Research|Infosys|Data Analyst|ECE; EEE|Cybersecurity, Kubernetes, Networking|Final-year students|London|Remote|AL072|2027-06-02|https://example.com/apply|Closed
OP032|Software Engineering Internship|Research|Google|DevOps Engineer|IT; AI & Data Science|Git, TensorFlow, Networking|Final-year students|Mumbai|On-site|AL003|2027-10-17|https://example.com/apply|Closed
OP033|AI/ML Research Intern|Part-time|Microsoft|Business Analyst|All departments|CSS, Kubernetes, C++|Final-year students|Pune|Remote|AL087|2027-03-15|https://example.com/apply|Closed
OP034|Java Developer – Entry Level|Internship|Freshworks|QA Engineer|All departments|TensorFlow, Git, Power BI|0–2 years|San Francisco|Remote|AL008|2027-11-02|https://example.com/apply|Open
OP035|Cloud Support Associate|Part-time|Google|Cybersecurity Analyst|IT; AI & Data Science|Kubernetes, Node.js, React|Fresh graduates|Chennai|Hybrid|AL015|2027-06-07|https://example.com/apply|Closed
OP036|Cybersecurity Internship|Referral|Cognizant|Network Engineer|All departments|AWS, Java, Machine Learning|2024–2028 batches|Hyderabad|Remote|AL032|2027-05-03|https://example.com/apply|Closing Soon
OP037|Graduate Trainee – IT|Part-time|Infosys|Data Scientist|IT; CSE|Power BI, C++, Docker|0–2 years|Toronto|On-site|AL008|2027-06-21|https://example.com/apply|Open
OP038|Software Engineering Internship|Research|Amazon|Network Engineer|IT; CSE|HTML, Git, Figma|Fresh graduates|Toronto|Remote|AL118|2027-03-04|https://example.com/apply|Open
OP039|AI/ML Research Intern|Referral|Atlassian|UI/UX Designer|IT; CSE|JavaScript, CSS, Azure|Fresh graduates|Dubai|Remote|AL072|2027-04-02|https://example.com/apply|Open
OP040|UI/UX Design Intern|Internship|Accenture|Project Manager|IT; AI & Data Science|JavaScript, React, Machine Learning|0–2 years|Hyderabad|Hybrid|AL006|2027-07-18|https://example.com/apply|Closed
`.trim();

export const SOP_OPPORTUNITIES_RAW: SopOpportunityRow[] = OPPORTUNITIES_TABLE.split('\n').map((line) => {
  const cols = line.split('|');
  return {
    opportunityId: cols[0],
    title: cols[1],
    type: cols[2] as SopOpportunityRow['type'],
    company: cols[3],
    designation: cols[4],
    eligibleDepartments: cols[5],
    requiredSkills: cols[6].split(',').map((s) => s.trim()).filter(Boolean),
    eligibility: cols[7],
    location: cols[8],
    workMode: cols[9] as SopOpportunityRow['workMode'],
    postedByAlumniId: cols[10],
    deadline: cols[11],
    demoApplicationLink: cols[12],
    status: cols[13] as SopOpportunityRow['status'],
  };
});

const EVENTS_TABLE = `
EV001|Alumni Meet|Guest Lecture|Faculty and Students|2027-12-15|Hybrid|MSGI Campus, Chennai|Alumni Association|https://example.com/register|Registration Open
EV002|Industry Expert Talk|Webinar|Students|2027-06-02|On campus|ECE Seminar Hall|Alumni Association|https://example.com/register|Registration Open
EV003|Career Guidance Webinar|Webinar|Faculty and Students|2027-09-25|On campus|Online link shared after registration|Alumni Association|https://example.com/register|Registration Open
EV004|Placement Preparation Session|Guest Lecture|Alumni|2027-11-11|Online|ECE Seminar Hall|Alumni Association|https://example.com/register|Registration Open
EV005|Batch Reunion|Guest Lecture|Alumni|2027-02-08|On campus|ECE Seminar Hall|Alumni Association|https://example.com/register|Registration Open
EV006|Technical Workshop|Workshop|Alumni|2027-06-11|On campus|Online link shared after registration|Alumni Association|https://example.com/register|Upcoming
EV007|Placement Preparation Session|Webinar|All MSGI members|2027-08-07|On campus|Online link shared after registration|Alumni Association|https://example.com/register|Upcoming
EV008|Industry Expert Talk|Networking|All MSGI members|2027-05-24|On campus|MSGI Campus, Chennai|Alumni Association|https://example.com/register|Completed
EV009|Placement Preparation Session|Workshop|All MSGI members|2027-10-10|Hybrid|Online link shared after registration|Alumni Association|https://example.com/register|Upcoming
EV010|Career Guidance Webinar|Networking|Alumni|2027-06-04|Online|MSGI Campus, Chennai|Alumni Association|https://example.com/register|Completed
EV011|Industry Expert Talk|Workshop|Faculty and Students|2027-10-13|Hybrid|ECE Seminar Hall|Alumni Association|https://example.com/register|Completed
EV012|Technical Workshop|Networking|Faculty and Students|2027-03-01|Online|MSGI Campus, Chennai|Alumni Association|https://example.com/register|Completed
EV013|Technical Workshop|Guest Lecture|Faculty and Students|2027-07-08|Hybrid|ECE Seminar Hall|Alumni Association|https://example.com/register|Registration Open
EV014|Alumni Meet|Workshop|Alumni|2027-05-12|On campus|Online link shared after registration|Alumni Association|https://example.com/register|Registration Open
EV015|Batch Reunion|Reunion|All MSGI members|2027-12-05|Hybrid|MSGI Campus, Chennai|Alumni Association|https://example.com/register|Registration Open
EV016|Placement Preparation Session|Reunion|Alumni|2027-04-07|On campus|MSGI Campus, Chennai|Alumni Association|https://example.com/register|Completed
EV017|Alumni Meet|Networking|Faculty and Students|2027-01-19|Online|MSGI Campus, Chennai|Alumni Association|https://example.com/register|Registration Open
EV018|Placement Preparation Session|Reunion|Faculty and Students|2027-12-06|On campus|Online link shared after registration|Alumni Association|https://example.com/register|Upcoming
EV019|Technical Workshop|Webinar|Students|2027-08-21|Hybrid|ECE Seminar Hall|Alumni Association|https://example.com/register|Upcoming
EV020|Career Guidance Webinar|Networking|Alumni|2027-06-14|Hybrid|Online link shared after registration|Alumni Association|https://example.com/register|Registration Open
`.trim();

export const SOP_EVENTS_RAW: SopEventRow[] = EVENTS_TABLE.split('\n').map((line) => {
  const cols = line.split('|');
  return {
    eventId: cols[0],
    eventName: cols[1],
    type: cols[2] as SopEventRow['type'],
    audience: cols[3],
    date: cols[4],
    mode: cols[5] as SopEventRow['mode'],
    venueDetails: cols[6],
    organizer: cols[7],
    demoRegistrationLink: cols[8],
    status: cols[9] as SopEventRow['status'],
  };
});

const PROJECTS_TABLE = `
PR001|Placement Tracker|Cybersecurity|Fictional demo project summary – replace with approved project details.|JavaScript, CSS, HTML|AL089|3|8 weeks|2|In Progress
PR002|Placement Tracker|Data Analytics|Fictional demo project summary – replace with approved project details.|C++, Linux, Machine Learning|AL032|5|12 weeks|2|Completed
PR003|Alumni Career Recommendation|Cybersecurity|Fictional demo project summary – replace with approved project details.|TensorFlow, AWS, Linux|AL121|5|12 weeks|4|In Progress
PR004|Accessible Learning Assistant|AI/ML|Fictional demo project summary – replace with approved project details.|React, SQL, Machine Learning|AL029|5|4 weeks|4|Open
PR005|AI Resume Feedback Tool|Cybersecurity|Fictional demo project summary – replace with approved project details.|JavaScript, AWS, Machine Learning|AL091|5|4 weeks|1|Open
PR006|AI Resume Feedback Tool|Web Development|Fictional demo project summary – replace with approved project details.|Power BI, Git, Machine Learning|AL106|4|8 weeks|2|Completed
PR007|Cybersecurity Awareness Portal|AI/ML|Fictional demo project summary – replace with approved project details.|Deep Learning, C++, Power BI|AL008|5|6 weeks|2|Completed
PR008|Alumni Career Recommendation|AI/ML|Fictional demo project summary – replace with approved project details.|AWS, Python, Git|AL109|4|12 weeks|3|Completed
PR009|Campus Energy Dashboard|Web Development|Fictional demo project summary – replace with approved project details.|C++, Azure, Cybersecurity|AL010|5|4 weeks|2|Completed
PR010|Campus Helpdesk Automation|Web Development|Fictional demo project summary – replace with approved project details.|Networking, Figma, React|AL145|3|6 weeks|1|Completed
PR011|AI Resume Feedback Tool|AI/ML|Fictional demo project summary – replace with approved project details.|Networking, AWS, Python|AL145|4|4 weeks|4|In Progress
PR012|Smart Attendance Analytics|Cybersecurity|Fictional demo project summary – replace with approved project details.|C++, Spring Boot, Kubernetes|AL103|3|6 weeks|4|Completed
PR013|Placement Tracker|AI/ML|Fictional demo project summary – replace with approved project details.|Python, Java, Cybersecurity|AL097|4|4 weeks|2|Open
PR014|AI Resume Feedback Tool|Data Analytics|Fictional demo project summary – replace with approved project details.|Kubernetes, Spring Boot, HTML|AL140|5|8 weeks|4|Completed
PR015|Alumni Career Recommendation|Mobile App|Fictional demo project summary – replace with approved project details.|SQL, Kubernetes, TensorFlow|AL085|4|12 weeks|1|Completed
PR016|Campus Energy Dashboard|Web Development|Fictional demo project summary – replace with approved project details.|C++, Data Analytics, Cybersecurity|AL028|4|12 weeks|3|In Progress
PR017|Placement Tracker|Data Analytics|Fictional demo project summary – replace with approved project details.|Git, SQL, Java|AL090|6|6 weeks|4|In Progress
PR018|Smart Attendance Analytics|AI/ML|Fictional demo project summary – replace with approved project details.|Data Analytics, React, Linux|AL129|5|6 weeks|3|Completed
PR019|Campus Helpdesk Automation|Cloud|Fictional demo project summary – replace with approved project details.|TensorFlow, SQL, Java|AL002|3|12 weeks|3|Completed
PR020|Campus Helpdesk Automation|AI/ML|Fictional demo project summary – replace with approved project details.|Data Analytics, HTML, Python|AL002|6|4 weeks|1|Open
`.trim();

export const SOP_PROJECTS_RAW: SopProjectRow[] = PROJECTS_TABLE.split('\n').map((line) => {
  const cols = line.split('|');
  return {
    projectId: cols[0],
    title: cols[1],
    domain: cols[2],
    summary: cols[3],
    requiredSkills: cols[4].split(',').map((s) => s.trim()).filter(Boolean),
    ownerAlumniId: cols[5],
    teamSize: Number(cols[6]),
    duration: cols[7],
    openPositions: Number(cols[8]),
    status: cols[9] as SopProjectRow['status'],
  };
});

const QUESTIONS_TABLE = `
QA001|Which skills are useful for a Java developer?|Career Guidance|Student|Fictional sample question.|AL116|32|Answered
QA002|How can I start learning machine learning?|Placements|Student|Fictional sample question.|AL054|3|Under Review
QA003|How can I start learning machine learning?|Higher Studies|Student|Fictional sample question.|AL076|34|Answered
QA004|How can I start learning machine learning?|Programming|Student|Fictional sample question.|AL019|38|Open
QA005|How do I prepare for technical interviews?|Career Guidance|Student|Fictional sample question.|AL125|10|Open
QA006|What should I include in an internship resume?|Higher Studies|Student|Fictional sample question.|AL047|17|Answered
QA007|How should I prepare for campus placements?|Interview Preparation|Student|Fictional sample question.|AL071|36|Answered
QA008|What are options for higher studies?|Higher Studies|Student|Fictional sample question.|AL122|5|Under Review
QA009|What should I include in an internship resume?|Interview Preparation|Student|Fictional sample question.|AL025|13|Answered
QA010|How should I prepare for campus placements?|Higher Studies|Student|Fictional sample question.|AL094|36|Open
QA011|Which skills are useful for a Java developer?|Career Guidance|Student|Fictional sample question.|AL124|2|Open
QA012|What should I include in an internship resume?|Programming|Student|Fictional sample question.|AL067|9|Under Review
QA013|Which skills are useful for a Java developer?|Internships|Student|Fictional sample question.|AL095|4|Under Review
QA014|How can I start learning machine learning?|Internships|Student|Fictional sample question.|AL007|4|Answered
QA015|What should I include in an internship resume?|Career Guidance|Student|Fictional sample question.|AL085|9|Open
QA016|What should I include in an internship resume?|Higher Studies|Student|Fictional sample question.|AL117|24|Under Review
QA017|How do I prepare for technical interviews?|Programming|Student|Fictional sample question.|AL042|29|Under Review
QA018|What are options for higher studies?|Programming|Student|Fictional sample question.|AL030|24|Under Review
QA019|How should I prepare for campus placements?|Placements|Student|Fictional sample question.|AL097|12|Open
QA020|Which skills are useful for a Java developer?|Internships|Student|Fictional sample question.|AL029|2|Under Review
`.trim();

export const SOP_QUESTIONS_RAW: SopQuestionRow[] = QUESTIONS_TABLE.split('\n').map((line) => {
  const cols = line.split('|');
  return {
    questionId: cols[0],
    title: cols[1],
    category: cols[2],
    askedByRole: cols[3],
    summary: cols[4],
    answeredByAlumniId: cols[5],
    helpfulCount: Number(cols[6]),
    status: cols[7] as SopQuestionRow['status'],
  };
});

const MEMORIES_TABLE = `
ML001|Cultural Fest Highlights|2013-2017|Information Technology|AL056|Fictional sample post; use only approved and consented media.|demo_memory_01.jpg|Approved
ML002|Graduation Day|2009-2013|AI & Data Science|AL053|Fictional sample post; use only approved and consented media.|demo_memory_02.jpg|Pending Review
ML003|Sports Day Highlights|2008-2012|Electrical & Electronics|AL023|Fictional sample post; use only approved and consented media.|demo_memory_03.jpg|Approved
ML004|Project Expo Moments|2016-2020|AI & Data Science|AL044|Fictional sample post; use only approved and consented media.|demo_memory_04.jpg|Approved
ML005|Graduation Day|2008-2012|Civil|AL124|Fictional sample post; use only approved and consented media.|demo_memory_05.jpg|Pending Review
ML006|Cultural Fest Highlights|2019-2023|Computer Science|AL004|Fictional sample post; use only approved and consented media.|demo_memory_06.jpg|Approved
ML007|Project Expo Moments|2013-2017|Computer Science|AL136|Fictional sample post; use only approved and consented media.|demo_memory_07.jpg|Pending Review
ML008|Graduation Day|2007-2011|Information Technology|AL058|Fictional sample post; use only approved and consented media.|demo_memory_08.jpg|Pending Review
ML009|Alumni Reunion Memories|2006-2010|Mechanical|AL135|Fictional sample post; use only approved and consented media.|demo_memory_09.jpg|Approved
ML010|Cultural Fest Highlights|2009-2013|Civil|AL109|Fictional sample post; use only approved and consented media.|demo_memory_10.jpg|Pending Review
ML011|First Day at College|2006-2010|AI & Data Science|AL044|Fictional sample post; use only approved and consented media.|demo_memory_11.jpg|Pending Review
ML012|Alumni Reunion Memories|2017-2021|Mechanical|AL042|Fictional sample post; use only approved and consented media.|demo_memory_12.jpg|Approved
ML013|Cultural Fest Highlights|2013-2017|Information Technology|AL022|Fictional sample post; use only approved and consented media.|demo_memory_13.jpg|Pending Review
ML014|Graduation Day|2020-2024|Electronics & Communication|AL095|Fictional sample post; use only approved and consented media.|demo_memory_14.jpg|Pending Review
ML015|Sports Day Highlights|2009-2013|Mechanical|AL059|Fictional sample post; use only approved and consented media.|demo_memory_15.jpg|Pending Review
ML016|Project Expo Moments|2012-2016|AI & Data Science|AL100|Fictional sample post; use only approved and consented media.|demo_memory_16.jpg|Pending Review
ML017|Project Expo Moments|2007-2011|Electrical & Electronics|AL135|Fictional sample post; use only approved and consented media.|demo_memory_17.jpg|Approved
ML018|Alumni Reunion Memories|2012-2016|AI & Data Science|AL058|Fictional sample post; use only approved and consented media.|demo_memory_18.jpg|Approved
ML019|Project Expo Moments|2010-2014|AI & Data Science|AL108|Fictional sample post; use only approved and consented media.|demo_memory_19.jpg|Approved
ML020|Graduation Day|2020-2024|Electrical & Electronics|AL098|Fictional sample post; use only approved and consented media.|demo_memory_20.jpg|Approved
`.trim();

export const SOP_MEMORIES_RAW: SopMemoryRow[] = MEMORIES_TABLE.split('\n').map((line) => {
  const cols = line.split('|');
  return {
    memoryId: cols[0],
    title: cols[1],
    batch: cols[2],
    department: cols[3],
    postedByAlumniId: cols[4],
    description: cols[5],
    demoMediaFilename: cols[6],
    moderationStatus: cols[7] as SopMemoryRow['moderationStatus'],
  };
});

export const SOP_FILTER_TEST_CASES: SopFilterTestCase[] = [
  { testId: 'TC01', scenario: 'Department exact match', inputConditions: 'Department = Information Technology', expectedResult: 'Every result has Department exactly Information Technology', category: 'Positive' },
  { testId: 'TC02', scenario: 'Passing year', inputConditions: 'Passing Year = 2020', expectedResult: 'Every result has Passing Year 2020', category: 'Positive' },
  { testId: 'TC03', scenario: 'Company filter', inputConditions: 'Company = TCS', expectedResult: 'Every result has Company TCS', category: 'Positive' },
  { testId: 'TC04', scenario: 'Designation filter', inputConditions: 'Current Designation = Software Engineer', expectedResult: 'Every result has that designation', category: 'Positive' },
  { testId: 'TC05', scenario: 'Industry filter', inputConditions: 'Industry Domain = Information Technology', expectedResult: 'Every result has that industry domain', category: 'Positive' },
  { testId: 'TC06', scenario: 'Location filter', inputConditions: 'Work City = Chennai', expectedResult: 'Every result has Work City Chennai', category: 'Positive' },
  { testId: 'TC07', scenario: 'Skills keyword', inputConditions: 'Skills contains Python', expectedResult: 'Every result contains Python in Skills', category: 'Positive' },
  { testId: 'TC08', scenario: 'Higher studies', inputConditions: 'Higher Studies Status = Completed', expectedResult: 'Every result has status Completed', category: 'Positive' },
  { testId: 'TC09', scenario: 'Entrepreneur filter', inputConditions: 'Entrepreneur Status = Yes', expectedResult: 'Every result has Entrepreneur Status Yes', category: 'Positive' },
  { testId: 'TC10', scenario: 'Mentor filter', inputConditions: 'Mentorship Available = Yes', expectedResult: 'Every result has Mentorship Available Yes', category: 'Positive' },
  { testId: 'TC11', scenario: 'AND combination', inputConditions: 'Department = IT AND Passing Year = 2020', expectedResult: 'Every result satisfies both conditions', category: 'Combination' },
  { testId: 'TC12', scenario: 'OR combination', inputConditions: 'Company = TCS OR Company = Zoho', expectedResult: 'Every result belongs to TCS or Zoho', category: 'Combination' },
  { testId: 'TC13', scenario: 'No result', inputConditions: 'Use a deliberately unmatched keyword', expectedResult: 'Show a clear No alumni found message; app must not crash', category: 'Edge case' },
  { testId: 'TC14', scenario: 'Case handling', inputConditions: "Search 'python' and 'PYTHON'", expectedResult: 'Case-insensitive search returns equivalent matches', category: 'Edge case' },
  { testId: 'TC15', scenario: 'Reset filters', inputConditions: 'Apply multiple filters then press Reset/Clear', expectedResult: 'All filters clear and full result set returns', category: 'Usability' },
];
