# LLM API Configuration
# Priority: Groq API (faster, more reliable) > Hugging Face API
# Set GROQ_API_KEY or HUGGINGFACE_API_KEY environment variable

# Groq API (recommended - free, fast, reliable)
# Get your API key from: https://console.groq.com/
Rails.application.config.groq_api_key = ENV['GROQ_API_KEY'] || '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'

# Hugging Face API (fallback)
# Get your API key from: https://huggingface.co/settings/tokens
Rails.application.config.huggingface_api_key = ENV['HUGGINGFACE_API_KEY'] || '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'

