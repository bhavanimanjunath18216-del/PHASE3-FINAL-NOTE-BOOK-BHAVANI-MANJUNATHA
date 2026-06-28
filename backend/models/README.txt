Put your trained model file here.

Expected filename: best_mobilenet.keras

This matches the checkpoint naming used in the original training
notebook (ModelCheckpoint saves to models/best_<model_name>.keras).
If you trained a different architecture and want to deploy that one
instead, rename the file accordingly and set the MODEL_FILENAME
environment variable when running app.py, e.g.:

    set MODEL_FILENAME=best_resnet50.keras      (Windows)
    export MODEL_FILENAME=best_resnet50.keras   (Mac/Linux)
