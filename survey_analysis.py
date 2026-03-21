"""
Survey Analysis Script
Computes One-Way ANOVA results for Likert-scale survey data
comparing Emotion-Sensitive vs Emotion-Insensitive chatbot responses.

Output: F-statistic, p-value, Partial η², Mean, Std for each statement.
"""

import numpy as np
from scipy import stats

# ============================================================
# ENTER YOUR SURVEY DATA HERE
# Each list contains individual participant ratings (1-5 Likert scale)
# ============================================================

# Statement 1: "The chatbot is capable of handling complex queries."
s1_emotion_sensitive   = [5, 4, 4, 5, 4, 4, 5, 3, 5, 4, 4, 5, 4, 4]
s1_emotion_insensitive = [4, 3, 4, 2, 3, 4, 5, 3, 4, 3, 2, 4, 3, 5, 4, 3]

# Statement 2: "I believe the chatbot has the necessary knowledge to answer my questions."
s2_emotion_sensitive   = [5, 4, 5, 4, 5, 4, 4, 5, 3, 5, 4, 4, 5, 4]
s2_emotion_insensitive = [4, 3, 4, 2, 4, 3, 5, 3, 4, 2, 3, 4, 3, 5, 4, 2]

# Statement 3: "Overall I trust this chatbot to assist me with my needs."
s3_emotion_sensitive   = [4, 4, 5, 4, 4, 3, 5, 4, 4, 5, 4, 3, 5, 4]
s3_emotion_insensitive = [4, 3, 2, 3, 4, 2, 4, 3, 3, 2, 4, 3, 5, 3, 3, 2]

# Statement 4: "I would use this chatbot again in the future for similar inquiries."
s4_emotion_sensitive   = [5, 4, 4, 5, 4, 5, 4, 4, 5, 4, 4, 5, 4, 4]
s4_emotion_insensitive = [4, 3, 3, 4, 2, 4, 3, 3, 4, 3, 3, 4, 2, 4, 3, 4]

# Statement 5: "I feel that the chatbot was supportive and understanding."
s5_emotion_sensitive   = [5, 4, 5, 4, 4, 5, 3, 4, 5, 4, 4, 5, 3, 4]
s5_emotion_insensitive = [4, 3, 2, 4, 3, 5, 2, 3, 4, 2, 4, 3, 5, 2, 3, 4]


# ============================================================
# ANALYSIS - DO NOT MODIFY BELOW
# ============================================================

statements = [
    {
        "name": "The chatbot is capable of handling complex queries.",
        "sensitive": s1_emotion_sensitive,
        "insensitive": s1_emotion_insensitive
    },
    {
        "name": "I believe the chatbot has the necessary knowledge to answer my questions.",
        "sensitive": s2_emotion_sensitive,
        "insensitive": s2_emotion_insensitive
    },
    {
        "name": "Overall I trust this chatbot to assist me with my needs.",
        "sensitive": s3_emotion_sensitive,
        "insensitive": s3_emotion_insensitive
    },
    {
        "name": "I would use this chatbot again in the future for similar inquiries.",
        "sensitive": s4_emotion_sensitive,
        "insensitive": s4_emotion_insensitive
    },
    {
        "name": "I feel that the chatbot was supportive and understanding.",
        "sensitive": s5_emotion_sensitive,
        "insensitive": s5_emotion_insensitive
    }
]

def compute_anova(group1, group2):
    """Compute One-Way ANOVA statistics."""
    g1 = np.array(group1, dtype=float)
    g2 = np.array(group2, dtype=float)
    
    n1, n2 = len(g1), len(g2)
    N = n1 + n2  # total participants
    k = 2        # number of groups
    
    # Means and Stds
    mean1, std1 = np.mean(g1), np.std(g1, ddof=1)
    mean2, std2 = np.mean(g2), np.std(g2, ddof=1)
    
    # One-Way ANOVA using scipy
    f_stat, p_value = stats.f_oneway(g1, g2)
    
    # Degrees of freedom
    df_between = k - 1        # = 1
    df_within = N - k          # = N - 2
    
    # Partial Eta Squared: η² = SS_between / (SS_between + SS_within)
    # Which is equivalent to: η² = (F * df_between) / (F * df_between + df_within)
    partial_eta_sq = (f_stat * df_between) / (f_stat * df_between + df_within)
    
    return {
        "f_stat": f_stat,
        "p_value": p_value,
        "df_between": df_between,
        "df_within": df_within,
        "partial_eta_sq": partial_eta_sq,
        "mean_sensitive": mean1,
        "std_sensitive": std1,
        "mean_insensitive": mean2,
        "std_insensitive": std2,
        "n_sensitive": n1,
        "n_insensitive": n2
    }


# ============================================================
# PRINT RESULTS
# ============================================================

print("=" * 120)
print("ONE-WAY ANOVA RESULTS: Emotion-Sensitive vs Emotion-Insensitive Chatbot")
print("=" * 120)
print()

# Table Header
print(f"{'Statement':<55} | {'Statistical Results':<30} | {'Emotion-Sensitive':<20} | {'Emotion-Insensitive':<20}")
print("-" * 120)

for stmt in statements:
    result = compute_anova(stmt["sensitive"], stmt["insensitive"])
    
    # Truncate statement name for display
    name = stmt["name"]
    if len(name) > 53:
        name = name[:50] + "..."
    
    # Format statistical results
    f_line = f"F({result['df_between']}, {result['df_within']}) = {result['f_stat']:.3f}"
    p_line = f"p = {result['p_value']:.3f}"
    eta_line = f"Partial η² = {result['partial_eta_sq']:.3f}"
    
    # Format group stats
    sens_mean = f"M = {result['mean_sensitive']:.3f}"
    sens_std = f"Std. = {result['std_sensitive']:.3f}"
    insens_mean = f"M = {result['mean_insensitive']:.3f}"
    insens_std = f"Std. = {result['std_insensitive']:.3f}"
    
    # Print row (3 lines per statement)
    print(f"{name:<55} | {f_line:<30} | {sens_mean:<20} | {insens_mean:<20}")
    print(f"{'':<55} | {p_line:<30} | {sens_std:<20} | {insens_std:<20}")
    print(f"{'':<55} | {eta_line:<30} | {'':<20} | {'':<20}")
    print("-" * 120)

# Significance summary
print()
print("=" * 120)
print("SIGNIFICANCE SUMMARY (α = 0.05)")
print("=" * 120)

for stmt in statements:
    result = compute_anova(stmt["sensitive"], stmt["insensitive"])
    sig = "✓ SIGNIFICANT" if result["p_value"] < 0.05 else "✗ Not significant"
    p_marker = f"(p = {result['p_value']:.3f})"
    print(f"  {sig} {p_marker:<15}  →  {stmt['name']}")

print()
print(f"Total participants: N = {len(statements[0]['sensitive']) + len(statements[0]['insensitive'])}")
print(f"  Emotion-Sensitive group:   n = {len(statements[0]['sensitive'])}")
print(f"  Emotion-Insensitive group: n = {len(statements[0]['insensitive'])}")
print()
