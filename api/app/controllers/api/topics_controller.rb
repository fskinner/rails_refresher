module Api
  class TopicsController < ApplicationController
    def index
      render json: Topic.order(:id)
    end

    def create
      topic = Topic.new(topic_params)
      if topic.save
        render json: topic, status: :created
      else
        render json: { errors: topic.errors }, status: :unprocessable_content
      end
    end

    private

    def topic_params
      params.expect(topic: [ :title ])
    end
  end
end
