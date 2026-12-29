(() => {
  const key = 'cv-editorial-job-pipeline-v1';
  const initial = [
    {id:'demo-01', role:'Senior Java Developer', origin:'Imported lead', stage:'Review', score:null,
     requirements:'Java, Spring Boot, SQL performance. Discuss ownership of backend services.',
     events:['Imported into the demo pipeline']},
    {id:'demo-02', role:'Backend Platform Engineer', origin:'Recruiter', stage:'Awaiting reply', score:null,
     requirements:'Java, Kubernetes and CI/CD. Coordinate a technical interview.',
     events:['Recruiter thread awaiting a response']},
    {id:'demo-03', role:'Java Platform Engineer',company:'Delta Systems',origin:'Recruiter',stage:'Technical test',score:null,due:'2027-01-15',task:'Review the test and submit the solution',
      requirements:'Design an idempotent API and describe how you would verify SQL performance.',events:['Technical assessment received','First interview completed']},
    {id:'demo-04',role:'Senior Backend Engineer',company:'Northstar Labs',origin:'Recruiter',stage:'First interview',score:null,due:'2027-01-14',task:'Confirm the proposed 30-minute HR call',
      requirements:'Java, Spring Boot, Redis Streams and measurable API performance work.',appointment:'2027-01-14 10:30 Asia/Ho_Chi_Minh',events:['HR proposed a first interview','CV shared']},
    {id:'demo-05',role:'Backend Lead',company:'River Platform',origin:'Imported lead',stage:'Final interview',score:null,due:'2027-01-20',task:'Prepare a delivery and team leadership case study',
      requirements:'Backend leadership, release coordination, observability and cloud deployment.',events:['Final interview requested','Technical test reviewed']},
    {id:'demo-06',role:'Platform Developer',company:'Aurora Labs',origin:'Recruiter',stage:'Offer',score:null,due:'2027-01-21',task:'Review the written offer and prepare a reply',
      requirements:'Java backend services, CI/CD and database migrations.',events:['Written offer received','Final interview completed']},
  ];
  let memory = initial;
  function load() {
    try {
      const content = localStorage.getItem(key);
      if (!content) return memory;
      const saved=JSON.parse(content);
      const ids=new Set(saved.map(job=>job.id));
      return [...saved,...initial.filter(job=>!ids.has(job.id))];
    } catch {
      return memory;
    }
  }
  function save(jobs) {
    try { localStorage.setItem(key, JSON.stringify(jobs)); } catch { return false; }
    memory = jobs;
    return true;
  }
  window.CVJobs = {key, load, save};
})();
