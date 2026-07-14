const ExperimentTypes = {
  STORAGE_KEY: 'experiment_types',

  // 6 built-in experiment types (read-only defaults)
  DEFAULTS: [
    {
      id: 'exp_icc', name: 'ICC', fullName: 'Immunocytochemistry',
      emoji: '🔬', color: '#7c8cf8', duration: '2-3 days', samples: 'Sputum slides',
      description: 'Detection of specific proteins in sputum cell samples using antibodies.',
      steps: ['Fix cells on slides', 'Permeabilize & block', 'Primary antibody incubation', 'Secondary antibody incubation', 'Counterstain & mount', 'Microscopy imaging'],
      tips: ['Use fresh sputum samples for best morphology', 'Include positive and negative controls', 'Optimize antibody concentration with titration']
    },
    {
      id: 'exp_wb', name: 'Western Blot', fullName: 'Western Blotting',
      emoji: '🧬', color: '#e71d36', duration: '1-2 days', samples: 'Cell/tissue lysates',
      description: 'Protein separation by SDS-PAGE and detection with specific antibodies.',
      steps: ['Protein extraction & quantification', 'SDS-PAGE gel preparation', 'Electrophoresis transfer', 'Membrane blocking', 'Antibody incubation', 'Detection & analysis'],
      tips: ['Keep samples on ice throughout', 'Use fresh transfer buffer', 'Optimize exposure time for detection']
    },
    {
      id: 'exp_exo', name: 'Exosome Isolation', fullName: 'Exosome Isolation from Blood Serum',
      emoji: '🩸', color: '#2ec4b6', duration: '1-2 days', samples: 'Blood serum',
      description: 'Isolation of exosomes from blood serum using differential ultracentrifugation.',
      steps: ['Blood collection & serum separation', 'Sequential centrifugation', 'Ultracentrifugation', 'PBS wash', 'Exosome pellet resuspension', 'Characterization (NTA/Western blot)'],
      tips: ['Process serum quickly to prevent degradation', 'Use ultra-clear centrifuge tubes', 'Store pellets at -80°C if not proceeding immediately']
    },
    {
      id: 'exp_mirna', name: 'miRNA Isolation', fullName: 'miRNA Isolation from Exosomes',
      emoji: '🧪', color: '#ff9f1c', duration: '1 day', samples: 'Exosome pellets',
      description: 'Extraction of miRNA from isolated exosome samples.',
      steps: ['Lysis buffer addition', 'Phase separation (phenol-chloroform)', 'RNA binding column purification', 'Wash steps', 'Elution of purified miRNA', 'Quality assessment (Bioanalyzer)'],
      tips: ['Use RNase-free reagents throughout', 'Work in a designated RNase-free area', 'Quantify RNA before proceeding to cDNA synthesis']
    },
    {
      id: 'exp_cdna', name: 'cDNA Synthesis', fullName: 'cDNA Synthesis from RNA',
      emoji: '🔄', color: '#9b5de5', duration: 'Half day', samples: 'Total RNA / miRNA',
      description: 'Reverse transcription of RNA to complementary DNA for downstream applications.',
      steps: ['RNA quantification & quality check', 'Primer annealing', 'Reverse transcription reaction', 'cDNA cleanup/quantification', 'Storage at -20°C'],
      tips: ['Use appropriate primers (oligo-dT, random hexamers, or gene-specific)', 'Include no-RT control', 'Avoid repeated freeze-thaw cycles']
    },
    {
      id: 'exp_rtqpcr', name: 'RT-qPCR', fullName: 'Quantitative Real-Time PCR',
      emoji: '📊', color: '#f15bb5', duration: '1 day', samples: '60 samples total',
      description: 'Quantitative amplification and measurement of target gene expression.',
      steps: ['Primer design & validation', 'Master mix preparation', 'Sample loading (96/384-well plate)', 'qPCR run setup', 'Data acquisition & analysis', 'Relative quantification (ΔΔCt)'],
      tips: ['Run technical replicates (minimum triplicates)', 'Include no-template and no-RT controls', 'Validate primer efficiency before running samples', 'Process 60 samples in batches to avoid pipetting errors']
    }
  ],

  // Palette offered when creating a custom type
  COLOR_PALETTE: [
    '#7c8cf8', '#e71d36', '#2ec4b6', '#ff9f1c', '#9b5de5', '#f15bb5',
    '#00bbf9', '#00f5d4', '#fee440', '#ff6b6b', '#4ecdc4', '#c77dff',
    '#06d6a0', '#ef476f', '#118ab2', '#073b4c'
  ],

  EMOJI_CHOICES: ['🧪', '🔬', '🧬', '🩸', '🦠', '💉', '🧫', '⚗️', '🔥', '❄️', '📡', '🧮'],

  getCustom() {
    return Storage.get(this.STORAGE_KEY, []);
  },

  getAll() {
    return [...this.DEFAULTS, ...this.getCustom()];
  },

  getById(id) {
    return this.getAll().find(t => t.id === id) || null;
  },

  getByName(name) {
    return this.getAll().find(t => t.name === name) || null;
  },

  getColor(name) {
    const t = this.getByName(name);
    return t ? t.color : '#6c757d';
  },

  addCustom(data) {
    const custom = this.getCustom();
    const entry = {
      id: 'exp_custom_' + Date.now(),
      name: data.name,
      fullName: data.fullName || data.name,
      emoji: data.emoji || '🧪',
      color: data.color || this.COLOR_PALETTE[custom.length % this.COLOR_PALETTE.length],
      duration: data.duration || '—',
      samples: data.samples || '—',
      description: data.description || '',
      steps: data.steps || [],
      tips: data.tips || [],
      custom: true
    };
    custom.push(entry);
    Storage.set(this.STORAGE_KEY, custom);
    return entry;
  },

  updateCustom(id, data) {
    const custom = this.getCustom().map(t =>
      t.id === id ? { ...t, ...data, id, custom: true } : t
    );
    Storage.set(this.STORAGE_KEY, custom);
  },

  removeCustom(id) {
    Storage.set(this.STORAGE_KEY, this.getCustom().filter(t => t.id !== id));
  },

  isCustom(id) {
    const t = this.getById(id);
    return !!(t && t.custom);
  }
};
