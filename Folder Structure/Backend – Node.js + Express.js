AI Service – Python + Flask

ai-service/
│
├── app.py
├── requirements.txt
├── config.py
│
├── forecasting/
│   ├── __init__.py
│   ├── data_preprocessing.py
│   ├── feature_engineering.py
│   ├── random_forest.py
│   ├── xgboost_model.py
│   ├── model_evaluation.py
│   ├── occupancy_prediction.py
│   └── dynamic_pricing.py
│
├── recommendation/
│   ├── __init__.py
│   ├── data_preprocessing.py
│   ├── content_based.py
│   ├── collaborative_filtering.py
│   ├── hybrid_recommendation.py
│   └── recommendation_evaluation.py
│
├── chatbot/
│   ├── __init__.py
│   ├── gemini_service.py
│   ├── knowledge_base.py
│   ├── document_loader.py
│   ├── embeddings.py
│   ├── retriever.py
│   └── rag_pipeline.py
│
├── trained_models/
│   ├── random_forest.pkl
│   ├── xgboost_model.json
│   └── recommendation_model.pkl
│
├── utils/
│   ├── database.py
│   └── preprocessing.py
│
└── tests/
    ├── test_forecasting.py
    ├── test_recommendation.py
    └── test_chatbot.py