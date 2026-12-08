# medRxiv submission sheet — PH-MissBench

Fill in each section in order. Text in code blocks is ready to paste.

## 1. Manuscript Basics

**Subject Area:** Epidemiology

**Title:**
```
PH-MissBench: rare-outcome prediction tasks with real, agency-documented missingness from U.S. birth records
```

## 2. Abstract and Author Declarations

**Abstract** (plain text, 2027 characters):
```
Background. Missing-data methods are usually compared on complete datasets with values deleted by simulation, which fixes the missingness mechanism by design. How methods behave on the missingness that public health analysts actually face is less well studied, particularly for rare outcomes.

Methods. PH-MissBench is an open benchmark built from U.S. National Center for Health Statistics (NCHS) natality public-use files for 2022-2024. Every predictor cell carries the missingness class documented by NCHS (observed, not stated, structurally not applicable, or imputed by NCHS), and NCHS-imputed values are restored to missing. Two tasks predict early preterm birth (obstetric-estimate gestation under 34 weeks) and very low birthweight (under 1,500 g) among singleton births to U.S. residents from 35 pre-pregnancy and prenatal items, with training on 2022-2023 and testing on 2024. Task files were hashed and frozen before any baseline was run. Six baselines were evaluated by area under the precision-recall curve (AUPRC) with 1,000-replicate stratified bootstrap intervals.

Results. The cohort comprised 6,324,305 training, 703,612 validation and 3,512,264 test births; test-year prevalence was 2.15% for early preterm birth and 1.06% for very low birthweight. The pipeline reproduced NCHS published birth totals exactly for all three years. In 2024, 38.23% of births had at least one predictor missing. Gradient boosting with native missing-value handling performed best (AUPRC 0.082 and 0.050); mean imputation with missing-value indicators (0.067, 0.038) outperformed chained-equations (0.063, 0.035) and iterative random-forest imputation (0.064, 0.036); complete-case analysis performed worst (0.061, 0.034) and was miscalibrated.

Conclusions. On population-scale U.S. birth records, approaches that let the model see missingness outperformed imputation alone, consistent with informative missingness. PH-MissBench provides frozen, reproducible tasks for comparing missing-data methods on real public health data.
```

**Author Approval:** tick it (you are the sole author).

**Competing Interests:** your answer, not mine. If you have none, choose the "no competing interest" option, which reads "The author has declared no competing interest." If you do have one, describe it there.

**Declarations:** answer Yes to each, with these details:
- Ethical guidelines followed and any IRB approvals obtained: **Yes**
- Details of the IRB or oversight body, paste:
```
The study used only openly available human data that were originally located at: https://www.cdc.gov/nchs/data_access/vitalstatsonline.htm (NCHS Natality Public Use Files, 2022-2024). These are de-identified public-use records; the work does not meet the definition of human subjects research under 45 CFR 46.102 and was not submitted for IRB review.
```
- Patient/participant consent and identifiers: **Yes** (no identifiable data were used)
- Clinical trial registration: **Yes** / not applicable (this is not a trial)
- Reporting guidelines followed: **Yes**

**Data Availability Statement:**
```
All data used are publicly available. The underlying records are the NCHS Natality Public Use Files for 2022-2024 (https://www.cdc.gov/nchs/data_access/vitalstatsonline.htm), used under the NCHS data-use restrictions and not redistributed. Code, task definitions, split manifests, the missingness audit, and baseline results are available at https://github.com/SelormBuaka/ph-missbench under MIT (code) and CC BY 4.0 (other materials) licenses; the scripts there rebuild the benchmark tasks from the NCHS files.
```

**Data Availability Links:**
```
https://github.com/SelormBuaka/ph-missbench
https://www.cdc.gov/nchs/data_access/vitalstatsonline.htm
```

**Clinical Protocols:** leave blank.

## 3. Author List

Click "Add Author":
- Name: Selorm Buaka
- ORCID: 0009-0005-3991-4859
- Email: othnielbuaka@gmail.com
- Institution: University of Northern Colorado (Applied Statistics and Research Methods), Greeley, CO, USA
- Corresponding author: yes

## 4. Funding Information

No funder to enter. If the form insists on a statement:
```
This study did not receive any funding.
```

## 5. Distribution/Reuse Options

**CC BY 4.0**. It matches the license on your GitHub materials.

## 6. Manuscript Files

- Manuscript file: **PH-MissBench_preprint.pdf** (single-column version; figures are already embedded, so no separate image files are needed)
- Supplemental files: none needed

## Before you press Submit

- medRxiv will not post a paper that is already on another preprint server. If you posted it to arXiv, don't also submit here.
- medRxiv screening usually takes 2-5 days. Save the DOI they send to your evidence log.
