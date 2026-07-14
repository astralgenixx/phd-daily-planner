const TroubleshootingView = {
  _issues: [
    { type: 'ICC', problem: 'No fluorescence signal', cause: 'Antibody concentration too low or old secondary antibody', solution: 'Increase primary antibody concentration; use fresh secondary antibody; extend incubation time' },
    { type: 'ICC', problem: 'High background staining', cause: 'Insufficient blocking or over-permeabilization', solution: 'Extend blocking time to 1 hour; reduce Triton X-100 concentration; increase washes' },
    { type: 'ICC', problem: 'Poor cell morphology', cause: 'Fixation issues', solution: 'Use fresh 4% PFA; fix for exactly 15 min at RT; avoid over-fixation' },
    { type: 'Western Blot', problem: 'No bands visible', cause: 'Transfer failure or antibody issues', solution: 'Check transfer efficiency with Ponceau S; verify antibody specificity; increase protein loading' },
    { type: 'Western Blot', problem: 'Multiple non-specific bands', cause: 'Antibody cross-reactivity', solution: 'Increase blocking time; use higher antibody dilution; try different blocking buffer (5% milk vs BSA)' },
    { type: 'Western Blot', problem: 'High background', cause: 'Insufficient washing', solution: 'Increase number of washes to 5×; extend each wash to 10 min; reduce antibody concentration' },
    { type: 'Exosome Isolation', problem: 'Low exosome yield', cause: 'Incomplete pelleting or degraded samples', solution: 'Extend ultracentrifugation to 2 hours; ensure 4°C temperature; use fresh serum samples' },
    { type: 'Exosome Isolation', problem: 'Protein contamination', cause: 'Inadequate washing steps', solution: 'Add extra PBS wash before final pelleting; centrifuge at higher speed for shorter time' },
    { type: 'miRNA Isolation', problem: 'RNA degradation', cause: 'RNase contamination', solution: 'Use RNase-free tubes and reagents; work in designated clean area; include RNase inhibitor' },
    { type: 'miRNA Isolation', problem: 'Low RNA concentration', cause: 'Insufficient lysis or column binding', solution: 'Increase lysis buffer volume; ensure proper mixing; elute in smaller volume for concentration' },
    { type: 'cDNA Synthesis', problem: 'No RT-PCR product', cause: 'Poor reverse transcription efficiency', solution: 'Check RNA quality (RIN > 7); optimize annealing temperature; use fresh reverse transcriptase' },
    { type: 'cDNA Synthesis', problem: 'Genomic DNA contamination', cause: 'No DNase treatment', solution: 'Treat RNA with DNase I before reverse transcription; include no-RT control' },
    { type: 'RT-qPCR', problem: 'Inconsistent Ct values', cause: 'Pipetting errors or poor mixing', solution: 'Use calibrated pipettes; prepare master mix; run technical triplicates; centrifuge plate before running' },
    { type: 'RT-qPCR', problem: 'Primer dimers detected', cause: 'Suboptimal primer design', solution: 'Redesign primers; check Tm differences; use SYBR green melt curve analysis; test primer efficiency' },
    { type: 'RT-qPCR', problem: 'No amplification', cause: 'Template degradation or inhibitor contamination', solution: 'Dilute template 1:10; check RNA/DNA quality; include positive control; verify thermal cycler function' }
  ],

  render() {
    const types = [...new Set(this._issues.map(i => i.type))];

    return `
      <div class="troubleshooting-view">
        <div class="card-header">
          <h2>🔧 Troubleshooting Guide</h2>
        </div>

        <div class="card search-card">
          <input type="text" id="ts-search" placeholder="🔍 Search issues (e.g., 'no bands', 'background', 'low yield')..." class="ts-search-input">
        </div>

        <div class="ts-type-filters">
          <button class="ts-type-btn active" data-type="all">All</button>
          ${types.map(t => `<button class="ts-type-btn" data-type="${t}">${t}</button>`).join('')}
        </div>

        <div class="card ts-table-card">
          <div class="ts-table-wrapper">
            <table class="ts-table">
              <thead>
                <tr>
                  <th>Experiment</th>
                  <th>Problem</th>
                  <th>Possible Cause</th>
                  <th>Solution</th>
                </tr>
              </thead>
              <tbody id="ts-tbody">
                ${this._issues.map(i => `
                  <tr data-type="${i.type}">
                    <td><span class="ts-type-badge" style="background: ${ExperimentTypes.getColor(i.type)}20; color: ${ExperimentTypes.getColor(i.type)}">${i.type}</span></td>
                    <td class="ts-problem">${i.problem}</td>
                    <td>${i.cause}</td>
                    <td>${i.solution}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <p id="ts-no-results" class="empty-state" style="display:none">No matching issues found.</p>
        </div>
      </div>
    `;
  },

  init() {
    const search = document.getElementById('ts-search');
    const tbody = document.getElementById('ts-tbody');
    const noResults = document.getElementById('ts-no-results');
    let activeType = 'all';

    const filterTable = () => {
      const query = search.value.toLowerCase();
      const rows = tbody.querySelectorAll('tr');
      let visible = 0;

      rows.forEach(row => {
        const type = row.dataset.type;
        const text = row.textContent.toLowerCase();
        const matchesType = activeType === 'all' || type === activeType;
        const matchesSearch = !query || text.includes(query);

        if (matchesType && matchesSearch) { row.style.display = ''; visible++; }
        else row.style.display = 'none';
      });

      noResults.style.display = visible === 0 ? '' : 'none';
    };

    search.addEventListener('input', filterTable);

    document.querySelectorAll('.ts-type-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.ts-type-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeType = btn.dataset.type;
        filterTable();
      });
    });
  }
};
